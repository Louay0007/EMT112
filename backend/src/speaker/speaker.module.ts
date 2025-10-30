import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { SpeakerService } from './speaker.service';
import { SpeakerController } from './speaker.controller';
import { SpeakerProfile, SpeakerProfileSchema } from './schemas/speaker-profile.schema';
import { SpeakerRequest, SpeakerRequestSchema } from './schemas/speaker-request.schema';
import { User, UserSchema } from '../user/schemas/user.schema';
import { Event, EventSchema } from '../event/schemas/event.schema';
import { EventSpeaker, EventSpeakerSchema } from '../event/schemas/event-speaker.schema';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: SpeakerProfile.name, schema: SpeakerProfileSchema },
      { name: SpeakerRequest.name, schema: SpeakerRequestSchema },
      { name: User.name, schema: UserSchema },
      { name: Event.name, schema: EventSchema },
      { name: EventSpeaker.name, schema: EventSpeakerSchema },
    ]),
    AuthModule
  ],
  controllers: [SpeakerController],
  providers: [SpeakerService],
  exports: [SpeakerService],
})
export class SpeakerModule {}
