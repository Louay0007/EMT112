import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Conversation, ConversationDocument } from './schemas/conversation.schema';
import { User, UserDocument } from '../auth/schemas/user.schema';
import { Registration, RegistrationDocument } from '../event-registration/schemas/registration.schema';
import { MessageService } from './message.service';
import { CreateConversationDto } from './dto/create-conversation.dto';
import { UserRole } from '../common/enums/user-role.enum';

@Injectable()
export class ConversationService {
  constructor(
    @InjectModel(Conversation.name) private conversationModel: Model<ConversationDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Registration.name) private registrationModel: Model<RegistrationDocument>,
    private messageService: MessageService,
  ) {}

  async createConversation(createConversationDto: CreateConversationDto): Promise<Conversation> {
    console.log('Creating conversation with data:', createConversationDto);
    const newConversation = new this.conversationModel(createConversationDto);
    return newConversation.save();
  }

  async getUserConversations(userId: string): Promise<any[]> {
    const convs = await this.conversationModel.find({ members: userId }).exec();
    // Enrich each conversation with participant info and recent messages
    return Promise.all(convs.map(async (c) => {
      const memberIds: string[] = (c.members || []).map((m: any) => m.toString());
      const otherId = memberIds.find(id => id !== userId) || null;
      const otherUser = otherId ? await this.userModel.findById(otherId).lean().exec() : null;
      // get recent messages (default params)
      let messages = [];
      try {
        messages = await this.messageService.getMessages(c._id.toString(), {});
      } catch (e) {
        messages = [];
      }
      return Object.assign({}, c.toObject ? c.toObject() : c, {
        members: memberIds,
        otherUser: otherUser ? { 
          _id: otherUser._id?.toString?.(), 
          name: otherUser.name, 
          email: otherUser.email, 
          avatar: (otherUser as any).photo || (otherUser as any).avatar || null,
          role: otherUser.role
        } : null,
        messages,
      });
    }));
  }

  async getAllConversations(): Promise<any[]> {
    console.log('getAllConversations service method called');
    const conversations = await this.conversationModel.find().exec();
    
    // Enrich conversations with participant details including photos
    return Promise.all(conversations.map(async (conv) => {
      const memberIds: string[] = (conv.members || []).map((m: any) => m.toString());
      const users = await this.userModel.find({ _id: { $in: memberIds } }).lean().exec();
      
      return Object.assign({}, conv.toObject ? conv.toObject() : conv, {
        members: memberIds,
        participantsInfo: users.map(u => ({ 
          _id: u._id?.toString?.(), 
          name: u.name, 
          email: u.email, 
          avatar: (u as any).photo || (u as any).avatar || null,
          role: u.role
        })),
      });
    }));
  }

  async getConversationById(conversationId: string): Promise<any | null> {
    const conv = await this.conversationModel.findById(conversationId).exec();
    if (!conv) return null;
    const memberIds: string[] = (conv.members || []).map((m: any) => m.toString());
    const users = await this.userModel.find({ _id: { $in: memberIds } }).lean().exec();
    const messages = await this.messageService.getMessages(conv._id.toString(), {});
    return Object.assign({}, conv.toObject ? conv.toObject() : conv, {
      members: memberIds,
      participantsInfo: users.map(u => ({ 
        _id: u._id?.toString?.(), 
        name: u.name, 
        email: u.email, 
        avatar: (u as any).photo || (u as any).avatar || null,
        role: u.role
      })),
      messages,
    });
  }

  async getUserById(userId: string): Promise<User | null> {
    return this.userModel.findById(userId).lean().exec();
  }

  async findOrCreateAdminConversation(userId: string): Promise<Conversation> {
    const admins = await this.userModel.find({ role: UserRole.ADMIN }).exec();
    const adminIds = admins.map(admin => admin._id.toString());
    const memberIds = [userId, ...adminIds];

    // Check if a conversation with these exact members already exists
    let conversation = await this.conversationModel.findOne({
      members: { $all: memberIds, $size: memberIds.length },
    }).exec();

    if (!conversation) {
      conversation = new this.conversationModel({
        members: memberIds,
        type: 'user_admin',
        hasAdminResponded: false
      });
      await conversation.save();
    }

    return conversation;
  }

  async markAdminResponded(conversationId: string): Promise<void> {
    await this.conversationModel.findByIdAndUpdate(conversationId, {
      hasAdminResponded: true,
      lastAdminResponseAt: new Date()
    }).exec();
  }

  async getUnrespondedConversations(): Promise<Conversation[]> {
    return this.conversationModel.find({
      type: 'user_admin',
      hasAdminResponded: false
    }).populate('members').exec();
  }

  async getUnrespondedOrganizerConversations(): Promise<Conversation[]> {
    return this.conversationModel.find({
      type: 'organizer_admin',
      hasAdminResponded: false
    }).populate('members').exec();
  }

  async getAllUnrespondedConversations(): Promise<Conversation[]> {
    return this.conversationModel.find({
      type: { $in: ['user_admin', 'organizer_admin'] },
      hasAdminResponded: false
    }).populate('members').exec();
  }

  async createOrganizerConversation(userId: string, organizerId: string, eventId: string): Promise<Conversation> {
    const registration = await this.registrationModel.findOne({
      userId,
      eventId,
      status: 'CONFIRMED',
    }).exec();

    if (!registration) {
      throw new Error('User is not confirmed for this event.');
    }

    const conversation = new this.conversationModel({ 
      members: [userId, organizerId],
      type: 'organizer_user'
    });
    return conversation.save();
  }

  async findOrCreateOrganizerAdminConversation(organizerId: string): Promise<Conversation> {
    console.log(`Finding or creating organizer-admin conversation for organizer ${organizerId}`);
    
    // Verify the user is an organizer
    const organizer = await this.userModel.findById(organizerId).exec();
    if (!organizer || organizer.role !== UserRole.ORGANIZER) {
      throw new Error('User is not an organizer');
    }

    // Get all admins
    const admins = await this.userModel.find({ role: UserRole.ADMIN }).exec();
    const adminIds = admins.map(admin => admin._id.toString());
    const memberIds = [organizerId, ...adminIds];

    // Check if a conversation with these exact members already exists
    let conversation = await this.conversationModel.findOne({
      members: { $all: memberIds, $size: memberIds.length },
      type: 'organizer_admin'
    }).exec();

    if (!conversation) {
      console.log(`Creating new organizer-admin conversation for organizer ${organizerId}`);
      conversation = new this.conversationModel({
        members: memberIds,
        type: 'organizer_admin',
        hasAdminResponded: false
      });
      await conversation.save();
    } else {
      console.log(`Found existing organizer-admin conversation: ${conversation._id}`);
    }

    return conversation;
  }
}
