import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type RoomDocument = Room & Document;

@Schema({ timestamps: true })
export class Room {
  @Prop({ type: Types.ObjectId, ref: 'Congress', required: true })
  congressId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  capacity: number;

  @Prop({ enum: ['male', 'female'], required: true })
  gender: string;

  @Prop({ default: 0 })
  currentOccupancy: number;
}

export const RoomSchema = SchemaFactory.createForClass(Room);


