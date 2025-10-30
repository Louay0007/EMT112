import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Body,
  Param,
  Query,
  Request,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserNotificationsService } from './user-notifications.service';
import { CreateNotificationDto, NotificationResponseDto, NotificationStatsDto } from './dto';
import { NotificationType } from './schemas/notification.schema';

@Controller('user/notifications')
@UseGuards(JwtAuthGuard)
export class UserNotificationsController {
  constructor(private readonly notificationsService: UserNotificationsService) {}

  /**
   * Get all notifications for current user
   * GET /user/notifications
   */
  @Get()
  async getMyNotifications(
    @Request() req,
    @Query('isRead') isRead?: string,
    @Query('isArchived') isArchived?: string,
    @Query('type') type?: NotificationType,
    @Query('limit') limit?: string,
    @Query('skip') skip?: string,
  ): Promise<NotificationResponseDto[]> {
    try {
      console.log('🔔 Getting notifications - req.user:', req.user);
      
      const userId = req.user?.id || req.user?.userId || req.user?.sub;

      if (!userId) {
        console.error('❌ No user ID found in request');
        throw new BadRequestException('User ID is required');
      }

      // Validate userId is a valid ObjectId format
      if (typeof userId !== 'string' || userId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(userId)) {
        console.error('❌ Invalid or malformed user ID:', userId);
        throw new BadRequestException('Invalid user ID format');
      }

      console.log('✅ User ID found:', userId);

      const options: any = {};
      if (isRead !== undefined) options.isRead = isRead === 'true';
      if (isArchived !== undefined) options.isArchived = isArchived === 'true';
      if (type) options.type = type;
      if (limit) options.limit = parseInt(limit, 10);
      if (skip) options.skip = parseInt(skip, 10);

      console.log('📝 Query options:', options);

      const result = await this.notificationsService.findAllByUser(userId, options);
      console.log('✅ Successfully fetched notifications:', result.length);
      
      return result;
    } catch (error) {
      console.error('❌ Error in getMyNotifications:', error);
      throw error;
    }
  }

  /**
   * Get unread notifications count
   * GET /user/notifications/unread/count
   */
  @Get('unread/count')
  async getUnreadCount(@Request() req): Promise<{ count: number }> {
    try {
      console.log('🔔 Getting unread count - req.user:', req.user);
      
      const userId = req.user?.id || req.user?.userId || req.user?.sub;

      if (!userId) {
        console.error('❌ No user ID found in unread count request');
        throw new BadRequestException('User ID is required');
      }

      // Validate userId is a valid ObjectId format
      if (typeof userId !== 'string' || userId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(userId)) {
        console.error('❌ Invalid or malformed user ID in unread count:', userId);
        throw new BadRequestException('Invalid user ID format');
      }

      console.log('✅ User ID found for unread count:', userId);

      const count = await this.notificationsService.getUnreadCount(userId);
      console.log('✅ Successfully got unread count:', count);
      
      return { count };
    } catch (error) {
      console.error('❌ Error in getUnreadCount:', error);
      throw error;
    }
  }

  /**
   * Get notification statistics
   * GET /user/notifications/stats
   */
  @Get('stats')
  async getStats(@Request() req): Promise<NotificationStatsDto> {
    const userId = req.user?.id || req.user?.userId || req.user?.sub;

    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    // Validate userId is a valid ObjectId format
    if (typeof userId !== 'string' || userId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(userId)) {
      throw new BadRequestException('Invalid user ID format');
    }

    return this.notificationsService.getStats(userId);
  }

  /**
   * Mark notification as read
   * PATCH /user/notifications/:id/read
   */
  @Patch(':id/read')
  async markAsRead(
    @Request() req,
    @Param('id') notificationId: string,
  ): Promise<NotificationResponseDto> {
    const userId = req.user?.id || req.user?.userId || req.user?.sub;

    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    // Validate userId is a valid ObjectId format
    if (typeof userId !== 'string' || userId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(userId)) {
      throw new BadRequestException('Invalid user ID format');
    }

    return this.notificationsService.markAsRead(notificationId, userId);
  }

  /**
   * Mark all notifications as read
   * PATCH /user/notifications/read-all
   */
  @Patch('read-all')
  @HttpCode(HttpStatus.OK)
  async markAllAsRead(@Request() req): Promise<{ modifiedCount: number }> {
    const userId = req.user?.id || req.user?.userId || req.user?.sub;

    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    // Validate userId is a valid ObjectId format
    if (typeof userId !== 'string' || userId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(userId)) {
      throw new BadRequestException('Invalid user ID format');
    }

    return this.notificationsService.markAllAsRead(userId);
  }

  /**
   * Archive notification
   * PATCH /user/notifications/:id/archive
   */
  @Patch(':id/archive')
  async archive(
    @Request() req,
    @Param('id') notificationId: string,
  ): Promise<NotificationResponseDto> {
    const userId = req.user?.id || req.user?.userId || req.user?.sub;

    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    // Validate userId is a valid ObjectId format
    if (typeof userId !== 'string' || userId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(userId)) {
      throw new BadRequestException('Invalid user ID format');
    }

    return this.notificationsService.archive(notificationId, userId);
  }

  /**
   * Delete notification
   * DELETE /user/notifications/:id
   */
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  async delete(
    @Request() req,
    @Param('id') notificationId: string,
  ): Promise<void> {
    const userId = req.user?.id || req.user?.userId || req.user?.sub;

    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    // Validate userId is a valid ObjectId format
    if (typeof userId !== 'string' || userId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(userId)) {
      throw new BadRequestException('Invalid user ID format');
    }

    return this.notificationsService.delete(notificationId, userId);
  }

  /**
   * Delete all notifications
   * DELETE /user/notifications
   */
  @Delete()
  @HttpCode(HttpStatus.OK)
  async deleteAll(@Request() req): Promise<{ deletedCount: number }> {
    const userId = req.user?.id || req.user?.userId || req.user?.sub;

    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    // Validate userId is a valid ObjectId format
    if (typeof userId !== 'string' || userId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(userId)) {
      throw new BadRequestException('Invalid user ID format');
    }

    return this.notificationsService.deleteAll(userId);
  }

  /**
   * Create a manual notification (for testing or admin use)
   * POST /user/notifications
   */
  @Post()
  async create(@Body() createDto: CreateNotificationDto): Promise<NotificationResponseDto> {
    return this.notificationsService.create(createDto);
  }

  /**
   * Create test notification for current user
   * POST /user/notifications/test
   */
  @Post('test')
  async createTestNotification(@Request() req): Promise<NotificationResponseDto> {
    try {
      const userId = req.user?.id || req.user?.userId || req.user?.sub;

      if (!userId) {
        throw new BadRequestException('User ID is required');
      }

      // Validate userId is a valid ObjectId format
      if (typeof userId !== 'string' || userId.length !== 24 || !/^[0-9a-fA-F]{24}$/.test(userId)) {
        throw new BadRequestException('Invalid user ID format');
      }

      console.log('Creating test notification for user:', userId);

      const testNotification = {
        userId,
        type: 'GENERAL' as any,
        title: 'Test Notification',
        message: 'This is a test notification to verify the system is working.',
        priority: 'MEDIUM' as any,
      };

      return this.notificationsService.create(testNotification);
    } catch (error) {
      console.error('Error creating test notification:', error);
      throw error;
    }
  }

  // ==================== HELPER ENDPOINTS FOR EVENT INTEGRATION ====================

  /**
   * Create event reminder notification
   * POST /user/notifications/event-reminder
   */
  @Post('event-reminder')
  async createEventReminder(
    @Body()
    body: {
      userId: string;
      eventId: string;
      eventName: string;
      eventDate: Date;
      metadata?: any;
    },
  ): Promise<NotificationResponseDto> {
    return this.notificationsService.createEventReminder(
      body.userId,
      body.eventId,
      body.eventName,
      new Date(body.eventDate),
      body.metadata,
    );
  }

  /**
   * Create registration confirmed notification
   * POST /user/notifications/registration-confirmed
   */
  @Post('registration-confirmed')
  async createRegistrationConfirmed(
    @Body()
    body: {
      userId: string;
      eventId: string;
      eventName: string;
      eventDate: Date;
      registrationId: string;
      metadata?: any;
    },
  ): Promise<NotificationResponseDto> {
    return this.notificationsService.createRegistrationConfirmed(
      body.userId,
      body.eventId,
      body.eventName,
      new Date(body.eventDate),
      body.registrationId,
      body.metadata,
    );
  }

  /**
   * Create event update notification
   * POST /user/notifications/event-update
   */
  @Post('event-update')
  async createEventUpdate(
    @Body()
    body: {
      userId: string;
      eventId: string;
      eventName: string;
      updateMessage: string;
      metadata?: any;
    },
  ): Promise<NotificationResponseDto> {
    return this.notificationsService.createEventUpdate(
      body.userId,
      body.eventId,
      body.eventName,
      body.updateMessage,
      body.metadata,
    );
  }

  /**
   * Create event cancelled notification
   * POST /user/notifications/event-cancelled
   */
  @Post('event-cancelled')
  async createEventCancelled(
    @Body()
    body: {
      userId: string;
      eventId: string;
      eventName: string;
      reason?: string;
      metadata?: any;
    },
  ): Promise<NotificationResponseDto> {
    return this.notificationsService.createEventCancelled(
      body.userId,
      body.eventId,
      body.eventName,
      body.reason,
      body.metadata,
    );
  }
}
