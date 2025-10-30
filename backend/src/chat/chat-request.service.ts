import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ChatRequest, ChatRequestDocument, ChatRequestStatus } from './schemas/chat-request.schema';
import { UserDocument } from '../auth/schemas/user.schema';
import { ConversationService } from './conversation.service';
import { MessageService } from './message.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { Conversation } from './schemas/conversation.schema';
import { ChatGateway } from './chat.gateway'; // Import ChatGateway

@Injectable()
export class ChatRequestService {
  constructor(
    @InjectModel(ChatRequest.name) private chatRequestModel: Model<ChatRequestDocument>,
    private conversationService: ConversationService,
    private chatGateway: ChatGateway, // Inject ChatGateway
    private messageService: MessageService,
  ) {}

  async createChatRequest(userId: string, message: string): Promise<ChatRequest> {
    console.log(`Creating chat request for user ${userId} with message: ${message}`);

    if (!userId) {
      console.error('createChatRequest called without a valid userId');
      // Throw a BadRequest-like error for the controller to translate into 400
      const err: any = new Error('Invalid userId');
      err.status = 400;
      throw err;
    }

    // Check if user already has a pending or assigned chat request
    const existingRequest = await this.chatRequestModel.findOne({
      userId: new Types.ObjectId(userId),
      status: { $in: [ChatRequestStatus.PENDING, ChatRequestStatus.ASSIGNED] }
    }).exec();

    if (existingRequest) {
      console.log(`User ${userId} already has an active chat request: ${existingRequest._id}`);

      // If there's an assigned conversation, return the existing request
      if (existingRequest.status === ChatRequestStatus.ASSIGNED && existingRequest.conversationId) {
        await existingRequest.populate('userId');
        return existingRequest as any;
      }

      // If pending, update the message and return
      existingRequest.message = message;
      const updatedRequest = await existingRequest.save();
      await updatedRequest.populate('userId');

      console.log(`Updated existing chat request: ${JSON.stringify(updatedRequest)}`);

      // Notify admins via WebSocket about the updated chat request
      try {
        this.chatGateway.notifyNewChatRequest(updatedRequest as any);
      } catch (e) {
        console.error('Failed to notify admins about updated chat request:', e);
      }

      return updatedRequest as any;
    }

    const newChatRequest = new this.chatRequestModel({
      userId: new Types.ObjectId(userId),
      message,
      status: ChatRequestStatus.PENDING
    });
    const savedRequest = await newChatRequest.save();

    // Populate userId for immediate response
    await savedRequest.populate('userId');

    console.log(`Chat request saved to database: ${JSON.stringify(savedRequest)}`);

    // Notify admins via WebSocket about the new chat request
    try {
      this.chatGateway.notifyNewChatRequest(savedRequest as any);
    } catch (e) {
      console.error('Failed to notify admins about new chat request:', e);
    }

    return savedRequest as any;
  }

  async getPendingChatRequests(): Promise<ChatRequest[]> {
    console.log('Fetching pending chat requests from database');
    const requests = await this.chatRequestModel
      .find({ status: ChatRequestStatus.PENDING })
      .populate('userId')
      .exec();
    console.log(`Pending chat requests fetched: ${JSON.stringify(requests)}`);
    console.log('Populated user details:', requests.map(req => req.userId));

    // Ensure a stable response shape for frontend (include userName and userAvatar if available)
    const safeRequests = requests.map(r => {
      const user: any = (r as any).userId || null;
      return Object.assign({}, r.toObject ? r.toObject() : r, {
        userName: user?.name || null,
        userAvatar: user?.avatar || null,
      });
    });

    return safeRequests as any;
  }

  async getChatRequestById(id: string): Promise<ChatRequest | null> {
    return this.chatRequestModel.findById(id).populate('userId').exec();
  }

  async assignChatRequest(requestId: string, adminId: string): Promise<ChatRequest> {
    const chatRequest = await this.chatRequestModel.findById(requestId).exec();
    if (!chatRequest) {
      throw new NotFoundException(`ChatRequest with ID ${requestId} not found`);
    }

    if (chatRequest.status !== ChatRequestStatus.PENDING) {
      throw new Error(`ChatRequest with ID ${requestId} is not pending`);
    }

    // Create a new conversation between the user and the admin
    const createConversationDto: CreateConversationDto = {
      members: [chatRequest.userId.toString(), adminId],
    };
  const conversation = await this.conversationService.createConversation(createConversationDto);

    chatRequest.status = ChatRequestStatus.ASSIGNED;
    chatRequest.assigneeAdminId = new Types.ObjectId(adminId);
    chatRequest.conversationId = new Types.ObjectId(conversation._id);

    const savedChatRequest = await chatRequest.save();

    // Create an initial message in the conversation with the user's original request message
    try {
      const userIdStr = chatRequest.userId.toString();
      const initialMsg = await this.messageService.createMessage(conversation._id.toString(), userIdStr, chatRequest.message || '');
      // attach a convenient field so frontend can show the initial message without an extra fetch
      (savedChatRequest as any).initialMessage = initialMsg;
    } catch (e) {
      console.error('Failed to create initial message for assigned chat request:', e);
    }

    // Notify clients via WebSocket
    this.chatGateway.notifyChatRequestAssigned(savedChatRequest);

    return savedChatRequest;
  }

  async closeChatRequest(requestId: string): Promise<ChatRequest> {
    const chatRequest = await this.chatRequestModel.findById(requestId).exec();
    if (!chatRequest) {
      throw new NotFoundException(`ChatRequest with ID ${requestId} not found`);
    }

    chatRequest.status = ChatRequestStatus.CLOSED;
    return chatRequest.save();
  }

  async getAssignedChatRequests(adminId: string): Promise<ChatRequest[]> {
    return this.chatRequestModel.find({ assigneeAdminId: adminId, status: ChatRequestStatus.ASSIGNED }).populate('userId').exec();
  }
}
