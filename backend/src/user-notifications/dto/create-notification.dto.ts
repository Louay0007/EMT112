import { IsString, IsOptional, IsEnum, IsDate, IsObject, IsMongoId } from 'class-validator';
import { Type } from 'class-transformer';
import { NotificationType, NotificationPriority } from '../schemas/notification.schema';

export class CreateNotificationDto {
  @IsMongoId()
  userId: string;

  @IsEnum(NotificationType)
  type: NotificationType;

  @IsString()
  title: string;

  @IsString()
  message: string;

  @IsOptional()
  @IsMongoId()
  eventId?: string;

  @IsOptional()
  @IsString()
  eventName?: string;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  eventDate?: Date;

  @IsOptional()
  @IsObject()
  metadata?: {
    eventLocation?: string;
    organizerName?: string;
    registrationId?: string;
    actionUrl?: string;
    imageUrl?: string;
    [key: string]: any;
  };

  @IsOptional()
  @IsEnum(NotificationPriority)
  priority?: NotificationPriority;

  @IsOptional()
  @IsDate()
  @Type(() => Date)
  scheduledFor?: Date;
}
