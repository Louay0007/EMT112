import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RegistrationDocument = Registration & Document;

@Schema({ timestamps: true })
export class Registration {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop()
  typeId: number;

  @Prop({
    type: String,
    enum: ['PENDING', 'CONFIRMED', 'CANCELLED', 'WAITLISTED'],
    default: 'PENDING'
  })
  status: string;

  @Prop()
  checkInCodeId: number;

  @Prop({ default: false })
  checkedIn: boolean;

  @Prop()
  checkedInAt: Date;

  @Prop({ required: false })
  gender: string;

  @Prop({ required: false })
  branch: string;

  // QR Code Checkin System
  @Prop()
  qrCheckinCode: string;

  @Prop({ default: false })
  qrCodeGenerated: boolean;

  @Prop()
  qrCodeGeneratedAt: Date;

  @Prop({ default: false })
  qrCodeEmailSent: boolean;

  @Prop()
  qrCodeEmailSentAt: Date;
}

export const RegistrationSchema = SchemaFactory.createForClass(Registration);

// Add compound index for unique constraint
RegistrationSchema.index({ eventId: 1, userId: 1 }, { unique: true });

// Ensure the schema is properly registered
RegistrationSchema.set('collection', 'registrations');