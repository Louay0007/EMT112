import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EventOrganizerDocument = EventOrganizer & Document;

@Schema({ timestamps: true })
export class EventOrganizer {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  organizerId: Types.ObjectId;

  @Prop({ default: false })
  isHost: boolean;

  @Prop({ default: true })
  pendingConfirmation: boolean;

  @Prop()
  expiresAt: Date;
}

export const EventOrganizerSchema = SchemaFactory.createForClass(EventOrganizer);

// Add compound index for unique constraint
EventOrganizerSchema.index({ eventId: 1, organizerId: 1 }, { unique: true });


