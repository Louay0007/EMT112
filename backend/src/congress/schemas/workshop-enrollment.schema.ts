import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type WorkshopEnrollmentDocument = WorkshopEnrollment & Document;

@Schema({ timestamps: true })
export class WorkshopEnrollment {
  @Prop({ type: Types.ObjectId, ref: 'CongressWorkshop', required: true })
  workshopId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ default: Date.now })
  enrolledAt: Date;

  @Prop({ default: 'pending' })
  status: string; // pending, confirmed, cancelled
}

export const WorkshopEnrollmentSchema = SchemaFactory.createForClass(WorkshopEnrollment);
