import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AttendanceController } from './attendance.controller';
import { AttendanceService } from './attendance.service';
import { Event, EventSchema } from '../../event/schemas/event.schema';
import { Registration, RegistrationSchema } from '../../event-registration/schemas/registration.schema';
import { AttendanceRecord, AttendanceRecordSchema } from './schemas/attendance-record.schema';
import { User, UserSchema } from '../../user/schemas/user.schema';
import { RegistrationService } from '../../event-registration/registration.service';
import { QrCodeService } from '../../common/services/qr-code.service';
import { EmailService } from '../../notifications/email.service';
import { AuthModule } from '../../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Event.name, schema: EventSchema },
      { name: Registration.name, schema: RegistrationSchema },
      { name: AttendanceRecord.name, schema: AttendanceRecordSchema },
      { name: User.name, schema: UserSchema },
    ]),
    AuthModule
  ],
  controllers: [AttendanceController],
  providers: [AttendanceService, RegistrationService, QrCodeService, EmailService],
  exports: [AttendanceService],
})
export class AttendanceModule {}
