import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification, NotificationDocument } from './schemas/notification.schema';
import { ChatMessage, ChatMessageDocument } from './schemas/chat-message.schema';

@Injectable()
export class NotificationService {
  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
    @InjectModel(ChatMessage.name) private chatMessageModel: Model<ChatMessageDocument>,
  ) {}

  async createNotification(userId: string, type: string, payload: any, meta?: any) {
    if (typeof this.notificationModel?.create !== 'function') {
      console.warn('Notification model not available');
      return null;
    }

    const notification = await this.notificationModel.create({
      userId,
      type,
      payload,
      meta,
    });

    return notification;
  }

  async getNotifications(userId: string, limit: number = 20) {
    return this.notificationModel.find({ userId })
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }

  async markAsRead(notificationId: string) {
    return this.notificationModel.findByIdAndUpdate(
      notificationId,
      { isRead: true },
      { new: true }
    ).exec();
  }

  async createChatMessage(eventId: string, userId: string, text: string, attachments?: any) {
    return this.chatMessageModel.create({
      eventId,
      userId,
      text,
      attachments,
    });
  }

  async getChatMessages(eventId: string, limit: number = 50) {
    return this.chatMessageModel.find({ eventId })
      .populate('userId', 'name photo')
      .sort({ createdAt: -1 })
      .limit(limit)
      .exec();
  }
}