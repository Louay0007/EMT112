import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EventPostDocument = EventPost & Document;

@Schema({ timestamps: true, versionKey: false })
export class EventPost {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true, index: true })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  authorId: Types.ObjectId;

  @Prop({ type: String, default: '' })
  content: string;

  @Prop({ type: String, required: true })
  imageUrl: string;

  @Prop({ type: [Types.ObjectId], ref: 'User', default: [] })
  likedBy: Types.ObjectId[];

  @Prop({ type: Number, default: 0 })
  likes: number;

  @Prop({ type: Boolean, default: false, index: true })
  pinned: boolean;

  @Prop({ type: String, enum: ['public', 'organizers', 'attendees'], default: 'public', index: true })
  visibility: string;
}

export const EventPostSchema = SchemaFactory.createForClass(EventPost);

EventPostSchema.index({ eventId: 1, pinned: -1, createdAt: -1 });
EventPostSchema.index({ authorId: 1, createdAt: -1 });

