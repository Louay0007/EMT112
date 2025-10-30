import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { OrganizerController } from './organizer.controller';
import { OrganizerService } from './organizer.service';
import { CollaboratorInvitationService } from './services/collaborator-invitation.service';
import { Event, EventSchema } from '../event/schemas/event.schema';
import { EventPost, EventPostSchema } from '../event/schemas/event-post.schema';
import { EventSponsor, EventSponsorSchema } from '../event/schemas/event-sponsor.schema';
import { EventSpeaker, EventSpeakerSchema } from '../event/schemas/event-speaker.schema';
import { EventCollaboratorInvitation, EventCollaboratorInvitationSchema } from './schemas/event-collaborator-invitation.schema';
import { Registration, RegistrationSchema } from '../event-registration/schemas/registration.schema';
import { EnrollmentSubmission, EnrollmentSubmissionSchema } from './enrollment/schemas/enrollment-submission.schema';
import { User, UserSchema } from '../user/schemas/user.schema';
import { SpeakerRequest, SpeakerRequestSchema } from '../speaker/schemas/speaker-request.schema';
import { SpeakerProfile, SpeakerProfileSchema } from '../speaker/schemas/speaker-profile.schema';
import { Feedback, FeedbackSchema } from './feedback/schemas/feedback.schema';
import { EmailService } from '../notifications/email.service';
import { AuthModule } from '../auth/auth.module';
import { AttendanceModule } from './attendance/attendance.module';
import { EnrollmentModule } from './enrollment/enrollment.module';
import { FeedbackModule } from './feedback/feedback.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Event.name, schema: EventSchema },
      { name: EventPost.name, schema: EventPostSchema },
      { name: EventSponsor.name, schema: EventSponsorSchema },
      { name: EventSpeaker.name, schema: EventSpeakerSchema },
      { name: EventCollaboratorInvitation.name, schema: EventCollaboratorInvitationSchema },
      { name: Registration.name, schema: RegistrationSchema },
      { name: EnrollmentSubmission.name, schema: EnrollmentSubmissionSchema },
      { name: User.name, schema: UserSchema },
      { name: SpeakerRequest.name, schema: SpeakerRequestSchema },
      { name: SpeakerProfile.name, schema: SpeakerProfileSchema },
      { name: Feedback.name, schema: FeedbackSchema },
    ]),
    AuthModule,
    AttendanceModule,
    EnrollmentModule,
    FeedbackModule,
  ],
  controllers: [OrganizerController],
  providers: [OrganizerService, CollaboratorInvitationService, EmailService],
  exports: [OrganizerService, CollaboratorInvitationService],
})
export class OrganizerModule {}
