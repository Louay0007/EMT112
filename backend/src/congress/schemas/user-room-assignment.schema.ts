import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserRoomAssignmentDocument = UserRoomAssignment & Document;

@Schema({ timestamps: true })
export class UserRoomAssignment {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Room', required: true })
  roomId: Types.ObjectId;

  @Prop({ 
    type: String, 
    enum: ['ASSIGNED', 'CONFIRMED', 'CANCELLED'], 
    default: 'ASSIGNED' 
  })
  status: string;

  @Prop({ default: Date.now })
  assignedAt: Date;

  @Prop()
  confirmedAt: Date;

  @Prop()
  cancelledAt: Date;

  @Prop()
  checkInTime: Date;

  @Prop()
  checkOutTime: Date;

  @Prop()
  notes: string; // For organizer notes

  @Prop({ type: Object })
  preferences: {
    roomType?: string;
    specialNeeds?: string;
    roommatePreferences?: string;
  };
}

export const UserRoomAssignmentSchema = SchemaFactory.createForClass(UserRoomAssignment);

// Compound indexes for performance and uniqueness
UserRoomAssignmentSchema.index({ eventId: 1, userId: 1 }, { unique: true });
UserRoomAssignmentSchema.index({ eventId: 1, roomId: 1 });
UserRoomAssignmentSchema.index({ userId: 1 });
UserRoomAssignmentSchema.index({ status: 1 });
