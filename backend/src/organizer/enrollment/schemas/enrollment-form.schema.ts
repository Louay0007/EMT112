import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EnrollmentFormDocument = EnrollmentForm & Document;

@Schema({ timestamps: true })
export class EnrollmentForm {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'EnrollmentField' }] })
  fieldIds: Types.ObjectId[];

  @Prop({ type: [{ type: Types.ObjectId, ref: 'PaymentMethod' }] })
  paymentMethodIds: Types.ObjectId[];

  @Prop({ type: Boolean, default: true })
  enabled: boolean;
}

export const EnrollmentFormSchema = SchemaFactory.createForClass(EnrollmentForm);

// Add unique index for eventId
EnrollmentFormSchema.index({ eventId: 1 }, { unique: true });

