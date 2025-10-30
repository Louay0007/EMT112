import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type NotificationDocument = Notification & Document;

export enum NotificationType {
  EVENT_REMINDER = 'EVENT_REMINDER',
  EVENT_UPDATE = 'EVENT_UPDATE',
  EVENT_CANCELLED = 'EVENT_CANCELLED',
  EVENT_STARTING_SOON = 'EVENT_STARTING_SOON',
  REGISTRATION_CONFIRMED = 'REGISTRATION_CONFIRMED',
  REGISTRATION_CANCELLED = 'REGISTRATION_CANCELLED',
  NEW_EVENT = 'NEW_EVENT',
  WORKSHOP_REMINDER = 'WORKSHOP_REMINDER',
  GENERAL = 'GENERAL',
}

export enum NotificationPriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

@Schema({ timestamps: true })
export class Notification {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  userId: Types.ObjectId;

  @Prop({ 
    type: String, 
    enum: Object.values(NotificationType), 
    required: true,
    index: true 
  })
  type: NotificationType;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  message: string;

  @Prop({ type: Types.ObjectId, ref: 'Event' })
  eventId?: Types.ObjectId;

  @Prop()
  eventName?: string;

  @Prop()
  eventDate?: Date;

  @Prop({ type: Object })
  metadata?: {
    eventLocation?: string;
    organizerName?: string;
    registrationId?: string;
    actionUrl?: string;
    imageUrl?: string;
    [key: string]: any;
  };

  @Prop({ 
    type: String, 
    enum: Object.values(NotificationPriority), 
    default: NotificationPriority.MEDIUM 
  })
  priority: NotificationPriority;

  @Prop({ default: false, index: true })
  isRead: boolean;

  @Prop({ default: false })
  isArchived: boolean;

  @Prop()
  readAt?: Date;

  @Prop({ default: false })
  emailSent: boolean;

  @Prop({ default: false })
  pushSent: boolean;

  @Prop()
  scheduledFor?: Date;

  @Prop({ default: false })
  isSent: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);

// Indexes for performance
NotificationSchema.index({ userId: 1, isRead: 1 });
NotificationSchema.index({ userId: 1, createdAt: -1 });
NotificationSchema.index({ type: 1, isSent: 1 });
NotificationSchema.index({ scheduledFor: 1, isSent: 1 });
