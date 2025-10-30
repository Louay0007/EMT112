import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserWorkshopSelectionDocument = UserWorkshopSelection & Document;

@Schema({ timestamps: true })
export class UserWorkshopSelection {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'CongressWorkshop', required: true })
  workshopId: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['PENDING_PRIORITY', 'SELECTED', 'CONFIRMED', 'CANCELLED'],
    default: 'SELECTED'
  })
  status: string;

  @Prop({ default: Date.now })
  selectedAt: Date;

  @Prop()
  confirmedAt?: Date;

  @Prop()
  cancelledAt?: Date;

  @Prop({ required: false })
  notes?: string;

  @Prop({ type: Number, required: false })
  priority?: number;
}

export const UserWorkshopSelectionSchema = SchemaFactory.createForClass(UserWorkshopSelection);

// Indexes
UserWorkshopSelectionSchema.index({ eventId: 1, userId: 1, workshopId: 1 }, { unique: true });
UserWorkshopSelectionSchema.index({ eventId: 1, userId: 1 });
UserWorkshopSelectionSchema.index({ workshopId: 1, status: 1 });
UserWorkshopSelectionSchema.index({ status: 1 });
