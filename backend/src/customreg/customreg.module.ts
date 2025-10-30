import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CustomRegController } from './customreg.controller';
import { CustomRegService } from './customreg.service';
import { OrganizerRegistration, OrganizerRegistrationSchema } from './schemas/organizer-registration.schema';
import { SpeakerRegistration, SpeakerRegistrationSchema } from './schemas/speaker-registration.schema';
import { User, UserSchema } from '../user/schemas/user.schema';
import { SpeakerProfile, SpeakerProfileSchema } from '../speaker/schemas/speaker-profile.schema';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: OrganizerRegistration.name, schema: OrganizerRegistrationSchema },
      { name: SpeakerRegistration.name, schema: SpeakerRegistrationSchema },
      { name: User.name, schema: UserSchema },
      { name: SpeakerProfile.name, schema: SpeakerProfileSchema },
    ]),
    AuthModule
  ],
  controllers: [CustomRegController],
  providers: [CustomRegService],
  exports: [CustomRegService], // Export AuthService not needed
})
export class CustomRegModule {}
