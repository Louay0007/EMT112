import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { NotificationGateway } from './notification.gateway';
import { NotificationService } from './notification.service';
import { EmailService } from './email.service';
import { Notification, NotificationSchema } from './schemas/notification.schema';
import { ChatMessage, ChatMessageSchema } from './schemas/chat-message.schema';
import { JwtModule } from '@nestjs/jwt';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Notification.name, schema: NotificationSchema },
      { name: ChatMessage.name, schema: ChatMessageSchema },
    ]),
    JwtModule,
    AuthModule
  ],
  providers: [NotificationService, NotificationGateway, EmailService],
  exports: [NotificationService, EmailService],
})
export class NotificationsModule {}
