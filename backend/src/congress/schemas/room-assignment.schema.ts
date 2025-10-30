import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types, Schema as MongooseSchema } from 'mongoose';

export type RoomAssignmentDocument = RoomAssignment & Document;

@Schema({ timestamps: true })
export class RoomAssignment {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Room', required: true })
  roomId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ type: String, enum: ['ASSIGNED', 'CANCELLED'], default: 'ASSIGNED' })
  status: string;

  @Prop({ type: MongooseSchema.Types.Mixed, default: {} })
  preferences: Record<string, any>;
}

export const RoomAssignmentSchema = SchemaFactory.createForClass(RoomAssignment);


