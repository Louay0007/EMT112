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

export interface NotificationMetadata {
  eventLocation?: string;
  organizerName?: string;
  registrationId?: string;
  actionUrl?: string;
  imageUrl?: string;
  [key: string]: any;
}

export interface Notification {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  eventId?: string;
  eventName?: string;
  eventDate?: string;
  metadata?: NotificationMetadata;
  priority: NotificationPriority;
  isRead: boolean;
  isArchived: boolean;
  readAt?: string;
  emailSent: boolean;
  pushSent: boolean;
  scheduledFor?: string;
  isSent: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface NotificationStats {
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

export interface NotificationFilters {
  isRead?: boolean;
  isArchived?: boolean;
  type?: NotificationType;
  limit?: number;
  skip?: number;
}
