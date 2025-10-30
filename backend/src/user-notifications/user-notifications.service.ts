import { Injectable, NotFoundException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Cron, CronExpression } from '@nestjs/schedule';
import { Notification, NotificationDocument, NotificationType, NotificationPriority } from './schemas/notification.schema';
import { CreateNotificationDto, NotificationResponseDto, NotificationStatsDto } from './dto';

@Injectable()
export class UserNotificationsService {
  private readonly logger = new Logger(UserNotificationsService.name);

  constructor(
    @InjectModel(Notification.name)
    private notificationModel: Model<NotificationDocument>,
  ) {}

  /**
   * Safely convert string to ObjectId. Returns null if invalid.
   */
  private toObjectId(id?: string): Types.ObjectId | null {
    try {
      if (!id || !Types.ObjectId.isValid(id)) return null;
      return new Types.ObjectId(id);
    } catch {
      return null;
    }
  }

  /**
   * Create a new notification
   */
  async create(createDto: CreateNotificationDto): Promise<NotificationResponseDto> {
    this.logger.log(`Creating notification for user: ${createDto.userId}`);

    const userObjectId = this.toObjectId(createDto.userId);
    if (!userObjectId) {
      this.logger.warn(`Attempted to create notification with invalid userId: ${createDto.userId}`);
      throw new NotFoundException('Invalid user');
    }
    const eventObjectId = this.toObjectId(createDto.eventId as any);

    const notification = new this.notificationModel({
      ...createDto,
      userId: userObjectId,
      eventId: eventObjectId || undefined,
    });

    const saved = await notification.save();
    return this.mapToResponseDto(saved);
  }

  /**
   * Get all notifications for a user
   */
  async findAllByUser(
    userId: string,
    options?: {
      isRead?: boolean;
      isArchived?: boolean;
      type?: NotificationType;
      limit?: number;
      skip?: number;
    },
  ): Promise<NotificationResponseDto[]> {
    try {
      this.logger.log(`Finding notifications for user: ${userId} with options:`, options);
      
      // Validate userId
      const userObjectId = this.toObjectId(userId);
      if (!userObjectId) {
        this.logger.warn(`Invalid userId provided to findAllByUser: ${userId}`);
        return [];
      }

      // Build query
      const query: any = { userId: userObjectId };

      if (options?.isRead !== undefined) {
        query.isRead = options.isRead;
      }
      if (options?.isArchived !== undefined) {
        query.isArchived = options.isArchived;
      }
      if (options?.type) {
        query.type = options.type;
      }

      this.logger.log(`Query built successfully`);

      // Execute query
      let notifications;
      try {
        notifications = await this.notificationModel
          .find(query)
          .sort({ createdAt: -1 })
          .limit(options?.limit || 50)
          .skip(options?.skip || 0)
          .lean()
          .exec();
      } catch (dbError) {
        this.logger.error('Database query error:', dbError);
        this.logger.error('Query was:', query);
        // Return empty array instead of throwing to prevent 500
        return [];
      }

      this.logger.log(`Found ${notifications?.length || 0} notifications`);

      // Map results
      if (!notifications || notifications.length === 0) {
        return [];
      }

      try {
        return notifications.map(n => this.mapToResponseDto(n));
      } catch (mapError) {
        this.logger.error('Error mapping notifications:', mapError);
        // Return empty array if mapping fails
        return [];
      }
    } catch (error) {
      this.logger.error('Unexpected error in findAllByUser:', error);
      this.logger.error('Error stack:', error.stack);
      // Return empty array instead of throwing to prevent 500
      return [];
    }
  }

  /**
   * Get unread notifications count
   */
  async getUnreadCount(userId: string): Promise<number> {
    try {
      this.logger.log(`Getting unread count for user: ${userId}`);
      
      const userObjectId = this.toObjectId(userId);
      if (!userObjectId) {
        this.logger.warn(`Invalid userId provided to getUnreadCount: ${userId}`);
        return 0;
      }

      try {
        const count = await this.notificationModel
          .countDocuments({
            userId: userObjectId,
            isRead: false,
            isArchived: false,
          })
          .exec();
        
        this.logger.log(`Found ${count} unread notifications`);
        return count;
      } catch (dbError) {
        this.logger.error('Database error in getUnreadCount:', dbError);
        // Return 0 instead of throwing to prevent 500
        return 0;
      }
    } catch (error) {
      this.logger.error('Unexpected error in getUnreadCount:', error);
      this.logger.error('Error stack:', error.stack);
      // Return 0 instead of throwing to prevent 500
      return 0;
    }
  }

  /**
   * Get notification statistics
   */
  async getStats(userId: string): Promise<NotificationStatsDto> {
    const userObjectId = this.toObjectId(userId);
    if (!userObjectId) {
      this.logger.warn(`Invalid userId provided to getStats: ${userId}`);
      return {
        total: 0,
        unread: 0,
        read: 0,
        archived: 0,
        byType: {},
        byPriority: {},
      };
    }

    const notifications = await this.notificationModel
      .find({ userId: userObjectId })
      .lean()
      .exec();

    const stats: NotificationStatsDto = {
      total: notifications.length,
      unread: notifications.filter(n => !n.isRead).length,
      read: notifications.filter(n => n.isRead).length,
      archived: notifications.filter(n => n.isArchived).length,
      byType: {},
      byPriority: {},
    };

    // Count by type
    notifications.forEach(n => {
      stats.byType[n.type] = (stats.byType[n.type] || 0) + 1;
      stats.byPriority[n.priority] = (stats.byPriority[n.priority] || 0) + 1;
    });

    return stats;
  }

  /**
   * Mark notification as read
   */
  async markAsRead(notificationId: string, userId: string): Promise<NotificationResponseDto> {
    const notifObjectId = this.toObjectId(notificationId);
    const userObjectId = this.toObjectId(userId);
    if (!notifObjectId || !userObjectId) {
      throw new NotFoundException('Notification not found');
    }

    const notification = await this.notificationModel
      .findOneAndUpdate(
        { _id: notifObjectId, userId: userObjectId },
        { isRead: true, readAt: new Date() },
        { new: true },
      )
      .lean()
      .exec();

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return this.mapToResponseDto(notification);
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId: string): Promise<{ modifiedCount: number }> {
    const userObjectId = this.toObjectId(userId);
    if (!userObjectId) {
      return { modifiedCount: 0 };
    }

    const result = await this.notificationModel
      .updateMany(
        { userId: userObjectId, isRead: false },
        { isRead: true, readAt: new Date() },
      )
      .exec();

    return { modifiedCount: result.modifiedCount };
  }

  /**
   * Archive notification
   */
  async archive(notificationId: string, userId: string): Promise<NotificationResponseDto> {
    const notifObjectId = this.toObjectId(notificationId);
    const userObjectId = this.toObjectId(userId);
    if (!notifObjectId || !userObjectId) {
      throw new NotFoundException('Notification not found');
    }

    const notification = await this.notificationModel
      .findOneAndUpdate(
        { _id: notifObjectId, userId: userObjectId },
        { isArchived: true },
        { new: true },
      )
      .lean()
      .exec();

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return this.mapToResponseDto(notification);
  }

  /**
   * Delete notification
   */
  async delete(notificationId: string, userId: string): Promise<void> {
    const notifObjectId = this.toObjectId(notificationId);
    const userObjectId = this.toObjectId(userId);
    if (!notifObjectId || !userObjectId) {
      throw new NotFoundException('Notification not found');
    }

    const result = await this.notificationModel
      .deleteOne({ _id: notifObjectId, userId: userObjectId })
      .exec();

    if (result.deletedCount === 0) {
      throw new NotFoundException('Notification not found');
    }
  }

  /**
   * Delete all notifications for a user
   */
  async deleteAll(userId: string): Promise<{ deletedCount: number }> {
    const result = await this.notificationModel
      .deleteMany({ userId: new Types.ObjectId(userId) })
      .exec();

    return { deletedCount: result.deletedCount };
  }

  // ==================== AUTO NOTIFICATION METHODS ====================

  /**
   * Create event reminder notification (24 hours before event)
   */
  async createEventReminder(
    userId: string,
    eventId: string,
    eventName: string,
    eventDate: Date,
    metadata?: any,
  ): Promise<NotificationResponseDto> {
    this.logger.log(`Creating event reminder for user ${userId}, event ${eventName}`);

    return this.create({
      userId,
      eventId,
      eventName,
      eventDate,
      type: NotificationType.EVENT_REMINDER,
      title: `Reminder: ${eventName}`,
      message: `Your event "${eventName}" is starting tomorrow at ${eventDate.toLocaleTimeString()}. Don't forget to attend!`,
      priority: NotificationPriority.HIGH,
      metadata: {
        ...metadata,
        actionUrl: `/events/${eventId}`,
      },
    });
  }

  /**
   * Create event starting soon notification (1 hour before)
   */
  async createEventStartingSoon(
    userId: string,
    eventId: string,
    eventName: string,
    eventDate: Date,
    metadata?: any,
  ): Promise<NotificationResponseDto> {
    this.logger.log(`Creating starting soon notification for user ${userId}, event ${eventName}`);

    return this.create({
      userId,
      eventId,
      eventName,
      eventDate,
      type: NotificationType.EVENT_STARTING_SOON,
      title: `Starting Soon: ${eventName}`,
      message: `Your event "${eventName}" is starting in 1 hour! Get ready to join.`,
      priority: NotificationPriority.URGENT,
      metadata: {
        ...metadata,
        actionUrl: `/events/${eventId}`,
      },
    });
  }

  /**
   * Create registration confirmed notification
   */
  async createRegistrationConfirmed(
    userId: string,
    eventId: string,
    eventName: string,
    eventDate: Date,
    registrationId: string,
    metadata?: any,
  ): Promise<NotificationResponseDto> {
    this.logger.log(`Creating registration confirmed for user ${userId}, event ${eventName}`);

    return this.create({
      userId,
      eventId,
      eventName,
      eventDate,
      type: NotificationType.REGISTRATION_CONFIRMED,
      title: 'Registration Confirmed! 🎉',
      message: `You're all set for "${eventName}" on ${eventDate.toLocaleDateString()}. We can't wait to see you there!`,
      priority: NotificationPriority.HIGH,
      metadata: {
        ...metadata,
        registrationId,
        actionUrl: `/events/${eventId}`,
      },
    });
  }

  /**
   * Create event update notification
   */
  async createEventUpdate(
    userId: string,
    eventId: string,
    eventName: string,
    updateMessage: string,
    metadata?: any,
  ): Promise<NotificationResponseDto> {
    this.logger.log(`Creating event update for user ${userId}, event ${eventName}`);

    return this.create({
      userId,
      eventId,
      eventName,
      type: NotificationType.EVENT_UPDATE,
      title: `Update: ${eventName}`,
      message: updateMessage,
      priority: NotificationPriority.MEDIUM,
      metadata: {
        ...metadata,
        actionUrl: `/events/${eventId}`,
      },
    });
  }

  /**
   * Create event cancelled notification
   */
  async createEventCancelled(
    userId: string,
    eventId: string,
    eventName: string,
    reason?: string,
    metadata?: any,
  ): Promise<NotificationResponseDto> {
    this.logger.log(`Creating event cancelled for user ${userId}, event ${eventName}`);

    return this.create({
      userId,
      eventId,
      eventName,
      type: NotificationType.EVENT_CANCELLED,
      title: `Event Cancelled: ${eventName}`,
      message: reason 
        ? `Unfortunately, "${eventName}" has been cancelled. Reason: ${reason}`
        : `Unfortunately, "${eventName}" has been cancelled. We apologize for any inconvenience.`,
      priority: NotificationPriority.URGENT,
      metadata: {
        ...metadata,
        actionUrl: `/events`,
      },
    });
  }

  /**
   * Create new event notification
   */
  async createNewEventNotification(
    userId: string,
    eventId: string,
    eventName: string,
    eventDate: Date,
    metadata?: any,
  ): Promise<NotificationResponseDto> {
    this.logger.log(`Creating new event notification for user ${userId}, event ${eventName}`);

    return this.create({
      userId,
      eventId,
      eventName,
      eventDate,
      type: NotificationType.NEW_EVENT,
      title: `New Event: ${eventName}`,
      message: `Check out our new event "${eventName}" happening on ${eventDate.toLocaleDateString()}. Register now!`,
      priority: NotificationPriority.MEDIUM,
      metadata: {
        ...metadata,
        actionUrl: `/events/${eventId}`,
      },
    });
  }

  // ==================== SCHEDULED JOBS ====================

  /**
   * Check for upcoming events and send reminders
   * Runs every hour
   */
  @Cron(CronExpression.EVERY_HOUR)
  async checkUpcomingEventsForReminders() {
    this.logger.log('Checking for upcoming events to send reminders...');

    // This is a placeholder - you'll need to integrate with your Event model
    // Example logic:
    // 1. Find events happening in 24 hours
    // 2. Find all registered users for those events
    // 3. Create reminder notifications for each user
    // 4. Mark reminders as sent to avoid duplicates

    this.logger.log('Reminder check completed');
  }

  /**
   * Check for events starting soon (1 hour before)
   * Runs every 15 minutes
   */
  @Cron('*/15 * * * *') // Every 15 minutes
  async checkEventsStartingSoon() {
    this.logger.log('Checking for events starting soon...');

    // This is a placeholder - integrate with your Event model
    // Example logic:
    // 1. Find events starting in 1 hour
    // 2. Find all registered users
    // 3. Create "starting soon" notifications
    // 4. Mark as sent

    this.logger.log('Starting soon check completed');
  }

  /**
   * Send scheduled notifications
   * Runs every 5 minutes
   */
  @Cron(CronExpression.EVERY_5_MINUTES)
  async sendScheduledNotifications() {
    this.logger.log('Sending scheduled notifications...');

    const now = new Date();
    const scheduledNotifications = await this.notificationModel
      .find({
        scheduledFor: { $lte: now },
        isSent: false,
      })
      .limit(100)
      .exec();

    for (const notification of scheduledNotifications) {
      try {
        // Mark as sent
        notification.isSent = true;
        await notification.save();

        // Here you would integrate with email/push notification services
        this.logger.log(`Sent scheduled notification: ${notification._id}`);
      } catch (error) {
        this.logger.error(`Failed to send notification ${notification._id}:`, error);
      }
    }

    this.logger.log(`Sent ${scheduledNotifications.length} scheduled notifications`);
  }

  /**
   * Clean up old archived notifications (older than 90 days)
   * Runs daily at 2 AM
   */
  @Cron(CronExpression.EVERY_DAY_AT_2AM)
  async cleanupOldNotifications() {
    this.logger.log('Cleaning up old archived notifications...');

    const ninetyDaysAgo = new Date();
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const result = await this.notificationModel
      .deleteMany({
        isArchived: true,
        createdAt: { $lt: ninetyDaysAgo },
      })
      .exec();

    this.logger.log(`Deleted ${result.deletedCount} old notifications`);
  }

  // ==================== HELPER METHODS ====================

  private mapToResponseDto(notification: any): NotificationResponseDto {
    // Defensive mapping to avoid runtime errors from malformed documents
    const id = notification?._id ? String(notification._id) : '';
    const userId = notification?.userId ? String(notification.userId) : '';
    const eventId = notification?.eventId ? String(notification.eventId) : undefined;

    return new NotificationResponseDto({
      id,
      userId,
      type: notification?.type,
      title: notification?.title || '',
      message: notification?.message || '',
      eventId,
      eventName: notification?.eventName,
      eventDate: notification?.eventDate,
      metadata: notification?.metadata || {},
      priority: notification?.priority,
      isRead: Boolean(notification?.isRead),
      isArchived: Boolean(notification?.isArchived),
      readAt: notification?.readAt || null,
      emailSent: Boolean(notification?.emailSent),
      pushSent: Boolean(notification?.pushSent),
      scheduledFor: notification?.scheduledFor || null,
      isSent: Boolean(notification?.isSent),
      createdAt: notification?.createdAt || new Date(),
      updatedAt: notification?.updatedAt || new Date(),
    });
  }
}
