import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EnrollmentSubmissionDocument = EnrollmentSubmission & Document;

@Schema({ timestamps: true })
export class EnrollmentSubmission {
  @Prop({ type: Types.ObjectId, ref: 'EnrollmentForm', required: true })
  formId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Object, required: true })
  answers: Record<string, any>;

  @Prop({ 
    type: String, 
    enum: ['pending', 'paid', 'failed', 'refunded'], 
    default: 'pending' 
  })
  paymentStatus: string;

  @Prop({ 
    type: String, 
    enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'WAITLISTED'], 
    default: 'PENDING' 
  })
  status: string;

  @Prop({ type: Types.ObjectId, ref: 'Registration' })
  registrationId: Types.ObjectId;
}

export const EnrollmentSubmissionSchema = SchemaFactory.createForClass(EnrollmentSubmission);

// Add indexes for performance
EnrollmentSubmissionSchema.index({ eventId: 1, userId: 1 }, { unique: true });
EnrollmentSubmissionSchema.index({ formId: 1 });
EnrollmentSubmissionSchema.index({ status: 1 });


