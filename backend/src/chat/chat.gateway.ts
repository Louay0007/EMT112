import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  WebSocketServer,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { MessageService } from './message.service';
import { ChatRequestDocument } from './schemas/chat-request.schema';
import { UserRole } from '../common/enums/user-role.enum';
import { JwtService } from '@nestjs/jwt';
import { Injectable } from '@nestjs/common';

@Injectable()
@WebSocketGateway({
  cors: {
    origin: ['http://localhost:5173', 'http://192.168.1.16:5173'],
    credentials: true
  },
  namespace: '/',
  transports: ['websocket', 'polling'],
  pingInterval: 25000,
  pingTimeout: 10000
})
export class ChatGateway implements OnGatewayConnection, OnGatewayDisconnect, OnGatewayInit {
  @WebSocketServer() server: Server;

  private connectedClients = new Map<string, Socket>();
  private readonly MAX_RECONNECT_ATTEMPTS = 5;

  constructor(
    private readonly messageService: MessageService,
    private readonly jwtService: JwtService
  ) {}

  afterInit(server: Server) {
    console.log('WebSocket Gateway initialized');
    
    // Middleware to handle authentication
    server.use(async (socket: Socket, next) => {
      try {
        const token = socket.handshake.auth?.token;
        
        if (!token) {
          return next(new Error('Authentication token missing'));
        }

        try {
          const decoded = this.jwtService.verify(token);
          socket.data.user = decoded;
          next();
        } catch (e) {
          next(new Error('Invalid token'));
        }
      } catch (e) {
        next(new Error('Authentication failed'));
      }
    });
  }

  async handleConnection(client: Socket) {
    try {
      if (!client.data.user) {
        console.log('Client connected without authentication');
        client.disconnect();
        return;
      }

      const userId = client.data.user.sub;
      console.log(`Authenticated connection attempt from user ${userId}`);

      // Handle existing connection
      const existingSocket = this.connectedClients.get(userId);
      if (existingSocket) {
        if (existingSocket.id === client.id) {
          console.log(`Duplicate connection attempt for user ${userId}`);
          return;
        }
        console.log(`Replacing existing connection for user ${userId}`);
        existingSocket.disconnect();
      }

      // Set up new connection
      this.connectedClients.set(userId, client);
      
      // Join relevant rooms
      const rooms = ['user_' + userId];
      if (client.data.user.roles?.includes(UserRole.ADMIN)) {
        rooms.push('admins');
      }
      if (client.data.user.roles?.includes(UserRole.ORGANIZER)) {
        rooms.push('organizers');
      }
      await Promise.all(rooms.map(room => client.join(room)));

      // Confirm connection
      client.emit('connection_established', {
        userId,
        roles: client.data.user.roles,
        timestamp: new Date().toISOString()
      });

      console.log(`Client connected successfully - ID: ${client.id}, User: ${userId}`);
      
    } catch (error) {
      console.error('Error in handleConnection:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: Socket) {
    for (const [userId, socket] of this.connectedClients.entries()) {
      if (socket.id === client.id) {
        this.connectedClients.delete(userId);
        console.log(`Client disconnected: ${userId}`);
        break;
      }
    }
  }

  @SubscribeMessage('join')
  async handleJoinRoom(
    @MessageBody() data: { room: string },
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    try {
      await client.join(data.room);
      console.log(`Client ${client.id} joined room: ${data.room}`);
    } catch (error) {
      console.error(`Failed to join room ${data.room}:`, error);
    }
  }

  @SubscribeMessage('message')
  async handleMessage(
    @MessageBody() data: { conversationId: string; content: string },
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    const userId = client.handshake.query.userId as string;
    if (!userId) return;

    const message = await this.messageService.createMessage(
      data.conversationId,
      userId,
      data.content,
    );

    this.server.to(`conversation:${data.conversationId}`).emit('message', message);
  }

  async notifyChatRequestAssigned(chatRequest: ChatRequestDocument) {
    // Notify admins to remove the request from their list
    this.server.to('admins').emit('admin:chatRequestRemoved', {
      requestId: chatRequest._id.toString(),
    });

    // Notify the user that their request was accepted
    const userClient = this.connectedClients.get(chatRequest.userId.toString());
    if (userClient) {
      userClient.emit('user:chatRequestAccepted', {
        conversationId: chatRequest.conversationId.toString(),
      });
    }
  }

  async notifyNewChatRequest(chatRequest: ChatRequestDocument) {
    // Emit the new chat request to admins
    this.server.to('admins').emit('admin:newChatRequest', {
      _id: chatRequest._id.toString(),
      userId: chatRequest.userId.toString(),
      message: chatRequest.message,
      status: chatRequest.status,
      createdAt: (chatRequest as any).createdAt ? (chatRequest as any).createdAt.toISOString() : new Date().toISOString(),
    });
  }

  async notifyConversationStatusChanged(conversationId: string, hasAdminResponded: boolean, lastAdminResponseAt?: Date) {
    // Notify all admins about conversation status change
    this.server.to('admins').emit('admin:conversationStatusChanged', {
      conversationId,
      hasAdminResponded,
      lastAdminResponseAt: lastAdminResponseAt?.toISOString(),
    });
  }

  async notifyOrganizerMessage(conversationId: string, organizerId: string, message: any) {
    // Notify all admins about new organizer message
    this.server.to('admins').emit('organizer:newMessage', {
      conversationId,
      organizerId,
      message,
      timestamp: new Date().toISOString(),
    });
  }

  async notifyAdminResponseToOrganizer(conversationId: string, organizerId: string, message: any) {
    // Notify the specific organizer about admin response
    const organizerClient = this.connectedClients.get(organizerId);
    if (organizerClient) {
      organizerClient.emit('admin:responseToOrganizer', {
        conversationId,
        message,
        timestamp: new Date().toISOString(),
      });
    }
  }
}
