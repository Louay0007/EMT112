import { NotificationType, NotificationPriority } from '../schemas/notification.schema';

export class NotificationResponseDto {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  eventId?: string;
  eventName?: string;
  eventDate?: Date;
  metadata?: {
    eventLocation?: string;
    organizerName?: string;
    registrationId?: string;
    actionUrl?: string;
    imageUrl?: string;
    [key: string]: any;
  };
  priority: NotificationPriority;
  isRead: boolean;
  isArchived: boolean;
  readAt?: Date;
  emailSent: boolean;
  pushSent: boolean;
  scheduledFor?: Date;
  isSent: boolean;
  createdAt: Date;
  updatedAt: Date;

  constructor(partial: Partial<NotificationResponseDto>) {
    Object.assign(this, partial);
  }
}

export class NotificationStatsDto {
  total: number;
  unread: number;
  read: number;
  archived: number;
  byType: {
    [key in NotificationType]?: number;
  };
  byPriority: {
    [key in NotificationPriority]?: number;
  };
}
