import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EnrollmentController } from './enrollment.controller';
import { EnrollmentService } from './enrollment.service';
import { Event, EventSchema } from '../../event/schemas/event.schema';
import { EnrollmentForm, EnrollmentFormSchema } from './schemas/enrollment-form.schema';
import { EnrollmentField, EnrollmentFieldSchema } from './schemas/enrollment-field.schema';
import { EnrollmentSubmission, EnrollmentSubmissionSchema } from './schemas/enrollment-submission.schema';
import { PaymentMethod, PaymentMethodSchema } from './schemas/payment-method.schema';
import { AuthModule } from '../../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Event.name, schema: EventSchema },
      { name: EnrollmentForm.name, schema: EnrollmentFormSchema },
      { name: EnrollmentField.name, schema: EnrollmentFieldSchema },
      { name: EnrollmentSubmission.name, schema: EnrollmentSubmissionSchema },
      { name: PaymentMethod.name, schema: PaymentMethodSchema },
    ]),
    AuthModule
  ],
  controllers: [EnrollmentController],
  providers: [EnrollmentService],
  exports: [EnrollmentService],
})
export class EnrollmentModule {}
