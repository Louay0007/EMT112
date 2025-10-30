import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PublicController } from './public.controller';
import { User, UserSchema } from '../user/schemas/user.schema';
import { Event, EventSchema } from '../event/schemas/event.schema';
import { EventPost, EventPostSchema } from '../event/schemas/event-post.schema';
import { EventCollaboratorInvitation, EventCollaboratorInvitationSchema } from '../organizer/schemas/event-collaborator-invitation.schema';
import { SpeakerRequest, SpeakerRequestSchema } from '../speaker/schemas/speaker-request.schema';
import { EnrollmentSubmission, EnrollmentSubmissionSchema } from '../organizer/enrollment/schemas/enrollment-submission.schema';
import { EnrollmentForm, EnrollmentFormSchema } from '../organizer/enrollment/schemas/enrollment-form.schema';
import { Registration, RegistrationSchema } from '../event-registration/schemas/registration.schema';
import { EventSpeaker, EventSpeakerSchema } from '../event/schemas/event-speaker.schema';
import { Feedback, FeedbackSchema } from '../organizer/feedback/schemas/feedback.schema';
import { Room, RoomSchema } from '../congress/schemas/room.schema';
import { RoomAssignment, RoomAssignmentSchema } from '../congress/schemas/room-assignment.schema';
import { AuthModule } from '../auth/auth.module';
import { OrganizerModule } from '../organizer/organizer.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Event.name, schema: EventSchema },
      { name: EventPost.name, schema: EventPostSchema },
      { name: EventCollaboratorInvitation.name, schema: EventCollaboratorInvitationSchema },
      { name: SpeakerRequest.name, schema: SpeakerRequestSchema },
      { name: EnrollmentSubmission.name, schema: EnrollmentSubmissionSchema },
      { name: EnrollmentForm.name, schema: EnrollmentFormSchema },
      { name: 'Registration', schema: RegistrationSchema },
      { name: EventSpeaker.name, schema: EventSpeakerSchema },
      { name: Feedback.name, schema: FeedbackSchema },
      { name: Room.name, schema: RoomSchema },
      { name: RoomAssignment.name, schema: RoomAssignmentSchema },
    ]),
    AuthModule,
    OrganizerModule,
  ],
  controllers: [PublicController],
})
export class PublicModule {}
