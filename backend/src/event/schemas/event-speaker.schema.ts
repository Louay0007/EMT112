import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EventSpeakerDocument = EventSpeaker & Document;

@Schema({ timestamps: true })
export class EventSpeaker {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  speakerId?: Types.ObjectId;

  @Prop({ 
    type: String, 
    enum: ['PENDING', 'ACCEPTED', 'REJECTED'], 
    default: 'PENDING' 
  })
  status: string;

  @Prop({ required: true })
  name: string;

  @Prop()
  photo: string;

  @Prop()
  title: string;

  @Prop()
  bio: string;
}

export const EventSpeakerSchema = SchemaFactory.createForClass(EventSpeaker);

// Add compound index for registered speakers only
// This ensures that the same registered speaker can't be added twice to the same event
EventSpeakerSchema.index({ eventId: 1, speakerId: 1 }, {
  unique: true,
  sparse: true, // Only index documents where speakerId exists
  partialFilterExpression: { speakerId: { $exists: true, $ne: null } }
});

// Add separate index for manual speakers to improve query performance
// NOTE: This is NOT unique - allows multiple speakers with same name per event
EventSpeakerSchema.index({ eventId: 1, name: 1 }, {
  sparse: true,
  partialFilterExpression: { speakerId: { $exists: false } }
});
