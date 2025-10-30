import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminAnalyticsController } from './admin-analytics.controller';
import { AdminAnalyticsService } from './admin-analytics.service';
import { User, UserSchema } from '../../user/schemas/user.schema';
import { Event, EventSchema } from '../../event/schemas/event.schema';
import { Registration, RegistrationSchema } from '../../event-registration/schemas/registration.schema';
import { Feedback, FeedbackSchema } from '../../organizer/feedback/schemas/feedback.schema';
import { AuthModule } from '../../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Event.name, schema: EventSchema },
      { name: Registration.name, schema: RegistrationSchema },
      { name: Feedback.name, schema: FeedbackSchema },
    ]),
    AuthModule
  ],
  controllers: [AdminAnalyticsController],
  providers: [AdminAnalyticsService],
  exports: [AdminAnalyticsService],
})
export class AdminAnalyticsModule {}
