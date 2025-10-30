import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type AttendanceRecordDocument = AttendanceRecord & Document;

@Schema({ timestamps: true })
export class AttendanceRecord {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop()
  checkInAt: Date;

  @Prop()
  checkOutAt: Date;

  @Prop({ required: true })
  method: string;
}

export const AttendanceRecordSchema = SchemaFactory.createForClass(AttendanceRecord);

// Add compound index for unique constraint
AttendanceRecordSchema.index({ eventId: 1, userId: 1 }, { unique: true });


