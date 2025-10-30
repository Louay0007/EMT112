import { Controller, Get, Post, Body, Param, Query, UseGuards, Request, ForbiddenException, HttpCode, HttpStatus, BadRequestException, InternalServerErrorException } from '@nestjs/common';
import { ConversationService } from './conversation.service';
import { MessageService } from './message.service';
import { ChatGateway } from './chat.gateway';
import { ChatRequestService } from './chat-request.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { GetMessagesDto } from './dto/get-messages.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/enums/user-role.enum';

@Controller('chat')
export class ChatController {
  constructor(
    private readonly conversationService: ConversationService,
    private readonly messageService: MessageService,
    private readonly chatRequestService: ChatRequestService,
    private readonly chatGateway: ChatGateway,
  ) {}

  // USER-FACING ENDPOINT TO SEND FIRST MESSAGE (creates conversation automatically)
  @Post('send-to-admin')
  @UseGuards(JwtAuthGuard)
  async sendToAdmin(@Request() req, @Body() body: { message: string }) {
    const userId = req?.user?.userId || req?.user?.id || req?.user?._id;
    console.log(`sendToAdmin called by user payload:`, req.user);
    if (!userId) {
      console.warn('sendToAdmin: no userId found on request.user, returning BadRequest');
      throw new BadRequestException('Invalid or missing user id');
    } 

    console.log(`Creating admin conversation for user ${userId}`);

    // Find or create admin conversation
    const conversation = await this.conversationService.findOrCreateAdminConversation(userId);

    // Send the first message
    const message = await this.messageService.createMessage(conversation._id.toString(), userId, body.message);

    // Emit the message to connected clients
    try {
      this.chatGateway.server.to(`conversation:${conversation._id}`).emit('message', message);
    } catch (err) {
      console.warn('Failed to emit message via gateway:', err?.message || err);
    }

    console.log(`Message sent to admin conversation: ${conversation._id}`);
    return {
      conversationId: conversation._id,
      message: message
    };
  }

  // ORGANIZER-FACING ENDPOINT TO SEND MESSAGE TO ADMIN
  @Post('organizer/send-to-admin')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ORGANIZER)
  async organizerSendToAdmin(@Request() req, @Body() body: { message: string }) {
    const organizerId = req?.user?.userId || req?.user?.id || req?.user?._id;
    console.log(`organizerSendToAdmin called by organizer:`, req.user);
    
    if (!organizerId) {
      console.warn('organizerSendToAdmin: no organizerId found on request.user');
      throw new BadRequestException('Invalid or missing organizer id');
    }

    if (!body.message || body.message.trim() === '') {
      throw new BadRequestException('Message content is required');
    }

    console.log(`Creating organizer-admin conversation for organizer ${organizerId}`);

    try {
      // Find or create organizer-admin conversation
      const conversation = await this.conversationService.findOrCreateOrganizerAdminConversation(organizerId);

      // Send the message
      const message = await this.messageService.createMessage(
        conversation._id.toString(), 
        organizerId, 
        body.message
      );

      // Emit the message to connected clients (admins and organizer)
      try {
        this.chatGateway.server.to(`conversation:${conversation._id}`).emit('message', message);
        // Also emit to admins room for notification
        this.chatGateway.server.to('admins').emit('organizer:newMessage', {
          conversationId: conversation._id.toString(),
          organizerId,
          message
        });
      } catch (err) {
        console.warn('Failed to emit message via gateway:', err?.message || err);
      }

      console.log(`Message sent to organizer-admin conversation: ${conversation._id}`);
      return {
        conversationId: conversation._id,
        message: message
      };
    } catch (error) {
      console.error('Error in organizerSendToAdmin:', error);
      throw new ForbiddenException(error.message || 'Failed to send message to admin');
    }
  }

  // LEGACY: Keep for backwards compatibility but mark as deprecated
  @Post('requests/admin')
  @UseGuards(JwtAuthGuard)
  async requestAdminChat(@Request() req, @Body() body: { message: string }) {
    console.warn('requestAdminChat is deprecated, use sendToAdmin instead');
    return this.sendToAdmin(req, body);
  }

  // ADMIN-FACING ENDPOINT TO VIEW PENDING REQUESTS
  @Get('requests/pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getPendingRequests() {
    console.log('Getting pending chat requests');
    return this.chatRequestService.getPendingChatRequests();
  }

  // ADMIN-FACING ENDPOINT TO ACCEPT A REQUEST
  @Post('requests/:id/accept')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  acceptRequest(@Request() req, @Param('id') id: string) {
    return this.chatRequestService.assignChatRequest(id, req.user.userId);
  }

  @Post('conversations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  createConversation(@Body() createConversationDto: CreateConversationDto) {
    return this.conversationService.createConversation(createConversationDto);
  }

  @Post('organizer-conversation')
  @UseGuards(JwtAuthGuard)
  async createOrganizerConversation(@Request() req, @Body() body: { organizerId: string; eventId: string }) {
    try {
      return await this.conversationService.createOrganizerConversation(req.user.userId, body.organizerId, body.eventId);
    } catch (error) {
      throw new ForbiddenException(error.message);
    }
  }

  @Get('conversations/:userId')
  @UseGuards(JwtAuthGuard)
  getUserConversations(@Param('userId') userId: string) {
    return this.conversationService.getUserConversations(userId);
  }

  // ORGANIZER-FACING ENDPOINT TO GET ORGANIZER CONVERSATIONS
  @Get('organizer/conversations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ORGANIZER)
  async getOrganizerConversations(@Request() req) {
    const organizerId = req?.user?.userId || req?.user?.id || req?.user?._id;
    console.log(`getOrganizerConversations called for organizer ${organizerId}`);
    
    if (!organizerId) {
      throw new BadRequestException('Invalid or missing organizer id');
    }

    return this.conversationService.getUserConversations(organizerId);
  }

  @Get('conversations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getAllConversations() {
    console.log('getAllConversations endpoint called');
    return this.conversationService.getAllConversations();
  }

  // Alternative route for admin conversations (fallback)
  @Get('admin/conversations')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getAdminConversations() {
    console.log('getAdminConversations endpoint called');
    return this.conversationService.getAllConversations();
  }

  // Get unresponded conversations (user-admin only)
  @Get('admin/conversations/unresponded')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getUnrespondedConversations() {
    console.log('getUnrespondedConversations endpoint called');
    return this.conversationService.getUnrespondedConversations();
  }

  // Get unresponded organizer conversations
  @Get('admin/conversations/organizer-unresponded')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getUnrespondedOrganizerConversations() {
    console.log('getUnrespondedOrganizerConversations endpoint called');
    return this.conversationService.getUnrespondedOrganizerConversations();
  }

  // Get all unresponded conversations (both user and organizer)
  @Get('admin/conversations/all-unresponded')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getAllUnrespondedConversations() {
    console.log('getAllUnrespondedConversations endpoint called');
    return this.conversationService.getAllUnrespondedConversations();
  }

  @Get('messages/:conversationId')
  @UseGuards(JwtAuthGuard)
  getMessages(
    @Param('conversationId') conversationId: string,
    @Query() getMessagesDto: GetMessagesDto,
  ) {
    return this.messageService.getMessages(conversationId, getMessagesDto);
  }

  // Expose a simple user lookup for the frontend to resolve user names
  @Get('users/:id')
  @UseGuards(JwtAuthGuard)
  async getUser(@Param('id') id: string) {
    const user = await this.conversationService.getUserById(id);
    if (!user) return null;
    const u: any = user;
    return { 
      _id: u._id?.toString?.(), 
      name: u.name, 
      email: u.email, 
      avatar: u.photo || u.avatar || null,
      role: u.role
    };
  }

  // HTTP endpoint to post a message to a conversation (used by the frontend)
  @Post('conversations/:conversationId/messages')
  @UseGuards(JwtAuthGuard)
  async postMessage(
    @Param('conversationId') conversationId: string,
    @Request() req,
    @Body() body: any,
  ) {
    try {
      // Accept a number of common JWT payload shapes: userId, sub, id, _id
      let senderId = req.user?.userId || req.user?.sub || req.user?.id || req.user?._id;
      if (!senderId && body?.senderId) {
        // Fallback: frontend may send a senderId in body (legacy). Use it but log a warning.
        senderId = body.senderId;
        console.warn('postMessage: using senderId from request body (fallback). This is less secure.', { senderId });
      }

      if (!senderId) {
        console.warn('postMessage: senderId not found on request.user or body', { user: req.user, body });
        throw new BadRequestException('senderId not provided');
      }
      console.debug('postMessage: resolved senderId', { senderId });

      // Validate conversationId is a valid ObjectId and exists
      const { Types } = require('mongoose');
      if (!Types.ObjectId.isValid(conversationId)) {
        throw new BadRequestException('Invalid conversationId');
      }
      const found = await this.conversationService.getConversationById(conversationId);
      if (!found) {
        console.warn('postMessage: conversation not found', { conversationId });
        throw new BadRequestException('Conversation not found');
      }

      let message;
      try {
        message = await this.messageService.createMessage(conversationId, senderId, body.content);
      } catch (err: any) {
        // If Mongoose validation failed, return a 400 with details
        if (err?.name === 'ValidationError') {
          console.warn('Validation error creating message', err?.message, { err });
          throw new BadRequestException(err.message);
        }
        console.error('Unexpected error creating message', err?.message || err, { err });
        throw new InternalServerErrorException('Failed to create message');
      }

      // Check if sender is admin and mark conversation as responded
      const sender = await this.conversationService.getUserById(senderId);
      const senderRole = (sender as any)?.role;
      
      if (sender && senderRole === 'ADMIN') {
        await this.conversationService.markAdminResponded(conversationId);
        // Notify all admins about the status change
        this.chatGateway.notifyConversationStatusChanged(conversationId, true, new Date());
        
        // If this is an organizer-admin conversation, notify the organizer
        if (found.type === 'organizer_admin') {
          const organizerId = found.members?.find((m: any) => m.toString() !== senderId);
          if (organizerId) {
            this.chatGateway.notifyAdminResponseToOrganizer(conversationId, organizerId.toString(), message);
          }
        }
      }

      // If sender is organizer in an organizer-admin conversation, notify admins
      if (sender && senderRole === 'ORGANIZER' && found.type === 'organizer_admin') {
        this.chatGateway.notifyOrganizerMessage(conversationId, senderId, message);
      }

      // Emit to conversation room so connected socket clients receive the new message
      try {
        this.chatGateway.server.to(`conversation:${conversationId}`).emit('message', message);
      } catch (err) {
        // If gateway/server isn't initialized yet, ignore emit error
        console.warn('Failed to emit message via gateway:', err?.message || err);
      }

      return message;
    } catch (err) {
      console.error('Error in postMessage:', err?.message || err, { conversationId, body });
      throw err;
    }
  }

  // BACKWARDS-COMPATIBILITY: alternate/fallback route used by some clients
  // Accepts the same payload and performs the same logic as POST /chat/conversations/:conversationId/messages
  @Post('messages/:conversationId')
  @UseGuards(JwtAuthGuard)
  async postMessageFallback(
    @Param('conversationId') conversationId: string,
    @Request() req,
    @Body() body: any,
  ) {
    console.debug('postMessageFallback called for conversation', conversationId, 'payload:', body);
    try {
      // Reuse same sender resolution logic as the primary endpoint
      let senderId = req.user?.userId || req.user?.sub || req.user?.id || req.user?._id;
      if (!senderId && body?.senderId) {
        senderId = body.senderId;
        console.warn('postMessageFallback: using senderId from request body (fallback).');
      }

      if (!senderId) {
        console.warn('postMessageFallback: senderId not found on request.user or body', { user: req.user, body });
        throw new BadRequestException('senderId not provided');
      }

      const { Types } = require('mongoose');
      if (!Types.ObjectId.isValid(conversationId)) {
        throw new BadRequestException('Invalid conversationId');
      }

      const found = await this.conversationService.getConversationById(conversationId);
      if (!found) {
        console.warn('postMessageFallback: conversation not found', { conversationId });
        throw new BadRequestException('Conversation not found');
      }

      let message;
      try {
        message = await this.messageService.createMessage(conversationId, senderId, body.content);
      } catch (err: any) {
        if (err?.name === 'ValidationError') {
          console.warn('Validation error creating message (fallback)', err?.message, { err });
          throw new BadRequestException(err.message);
        }
        console.error('Unexpected error creating message (fallback)', err?.message || err, { err });
        throw new InternalServerErrorException('Failed to create message');
      }

      // Check if sender is admin and mark conversation as responded
      const sender = await this.conversationService.getUserById(senderId);
      const senderRole = (sender as any)?.role;
      
      if (sender && senderRole === 'ADMIN') {
        await this.conversationService.markAdminResponded(conversationId);
        // Notify all admins about the status change
        this.chatGateway.notifyConversationStatusChanged(conversationId, true, new Date());
        
        // If this is an organizer-admin conversation, notify the organizer
        if (found.type === 'organizer_admin') {
          const organizerId = found.members?.find((m: any) => m.toString() !== senderId);
          if (organizerId) {
            this.chatGateway.notifyAdminResponseToOrganizer(conversationId, organizerId.toString(), message);
          }
        }
      }

      // If sender is organizer in an organizer-admin conversation, notify admins
      if (sender && senderRole === 'ORGANIZER' && found.type === 'organizer_admin') {
        this.chatGateway.notifyOrganizerMessage(conversationId, senderId, message);
      }

      try {
        this.chatGateway.server.to(`conversation:${conversationId}`).emit('message', message);
      } catch (err) {
        console.warn('Failed to emit message via gateway (fallback):', err?.message || err);
      }

      return message;
    } catch (err) {
      console.error('Error in postMessageFallback:', err?.message || err, { conversationId, body });
      throw err;
    }
  }

  @Get('admin/requests/pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  async getPendingChatRequestsAdmin() {
    console.log('Getting pending chat requests for admin');
    return this.chatRequestService.getPendingChatRequests();
  }

  @Post('admin/requests/:id/assign')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async assignChatRequest(@Param('id') requestId: string, @Request() req) {
    console.log(`Assigning chat request ${requestId} to admin ${req.user.userId}`);
    const adminId = req.user.userId;
    return this.chatRequestService.assignChatRequest(requestId, adminId);
  }

  // Legacy/alternate route to support older clients that call /chat/requests/:id/assign
  @Post('requests/:id/assign')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async assignChatRequestLegacy(@Param('id') requestId: string, @Request() req) {
    console.log(`(legacy) Assigning chat request ${requestId} to admin ${req.user.userId}`);
    const adminId = req.user.userId;
    return this.chatRequestService.assignChatRequest(requestId, adminId);
  }

  @Post('admin/requests/:id/close')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  @HttpCode(HttpStatus.OK)
  async closeChatRequest(@Param('id') requestId: string) {
    console.log(`Closing chat request ${requestId}`);
    return this.chatRequestService.closeChatRequest(requestId);
  }
}
