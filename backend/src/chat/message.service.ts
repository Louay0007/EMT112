
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Message, MessageDocument } from './schemas/message.schema';
import { GetMessagesDto } from './dto/get-messages.dto';

@Injectable()
export class MessageService {
  constructor(@InjectModel(Message.name) private messageModel: Model<MessageDocument>) {}

  async createMessage(conversationId: string, senderId: string, content: string): Promise<Message> {
    const newMessage = new this.messageModel({ conversationId, senderId, content });
    return newMessage.save();
  }

  async getMessages(conversationId: string, getMessagesDto: GetMessagesDto): Promise<Message[]> {
    const { limit = 20, offset = 0 } = getMessagesDto;
    return this.messageModel
      .find({ conversationId })
      .sort({ createdAt: 1 })
      .skip(offset)
      .limit(limit)
      .exec();
  }
}
