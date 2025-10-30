import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { JwtService } from '@nestjs/jwt';
import { Injectable } from '@nestjs/common';
import { NotificationService } from './notification.service';

@WebSocketGateway({
  cors: {
    origin: process.env.FRONTEND_URL || '*',
    credentials: true,
  },
  pingInterval: 25000,
  pingTimeout: 60000,
})
@Injectable()
export class NotificationGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  constructor(
    private readonly jwtService: JwtService,
    private readonly notificationService: NotificationService,
  ) {
    // Simple event emitter for socket events
    // Note: This is a simplified version - in production you might want to use a proper event emitter
  }

  async handleConnection(socket: Socket) {
    try {
      const token = socket.handshake.auth?.token || socket.handshake.query?.token;
      if (!token) return socket.disconnect(true);
      const payload = this.jwtService.verify(token, { secret: process.env.JWT_SECRET });
      if (!payload?.id) return socket.disconnect(true);
      socket.data.userId = payload.id;
      // Join user room
      socket.join(`user:${payload.id}`);
      // Optionally join organizer/event/admin rooms based on roles/subscriptions
      // TODO: fetch subscriptions and join rooms
    } catch {
      socket.disconnect(true);
    }
  }

  handleDisconnect(socket: Socket) {
    // Optionally handle presence
  }

  // Example: chat message
  @SubscribeMessage('chat.message')
  async handleChatMessage(@MessageBody() data: any, @ConnectedSocket() socket: Socket) {
    // Validate, persist, and broadcast chat message
    // TODO: call NotificationService to persist and emit
  }
}
