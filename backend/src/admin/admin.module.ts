import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { AdminAnalyticsModule } from './analytics/admin-analytics.module';
import { User, UserSchema } from '../user/schemas/user.schema';
import { Event, EventSchema } from '../event/schemas/event.schema';
import { EventSponsor, EventSponsorSchema } from '../event/schemas/event-sponsor.schema';
import { Registration, RegistrationSchema } from '../event-registration/schemas/registration.schema';
import { Feedback, FeedbackSchema } from '../organizer/feedback/schemas/feedback.schema';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Event.name, schema: EventSchema },
      { name: EventSponsor.name, schema: EventSponsorSchema },
      { name: Registration.name, schema: RegistrationSchema },
      { name: Feedback.name, schema: FeedbackSchema },
    ]),
    AuthModule,
    AdminAnalyticsModule
  ],
  controllers: [AdminController],
  providers: [AdminService],
  exports: [AdminService],
})
export class AdminModule {}
