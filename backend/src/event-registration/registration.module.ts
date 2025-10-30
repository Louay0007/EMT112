import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { RegistrationController } from './registration.controller';
import { RegistrationService } from './registration.service';
import { Registration, RegistrationSchema } from './schemas/registration.schema';
import { Event, EventSchema } from '../event/schemas/event.schema';
import { User, UserSchema } from '../user/schemas/user.schema';
import { QrCodeService } from '../common/services/qr-code.service';
import { EmailService } from '../notifications/email.service';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Registration.name, schema: RegistrationSchema },
      { name: Event.name, schema: EventSchema },
      { name: User.name, schema: UserSchema },
    ]),
    AuthModule
  ],
  controllers: [RegistrationController],
  providers: [RegistrationService, QrCodeService, EmailService],
  exports: [RegistrationService, QrCodeService],
})
export class RegistrationModule {}
