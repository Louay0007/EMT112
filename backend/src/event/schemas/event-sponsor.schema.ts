import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EventSponsorDocument = EventSponsor & Document;

@Schema({ timestamps: true })
export class EventSponsor {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  tier: string;

  @Prop()
  logoUrl: string;
}

export const EventSponsorSchema = SchemaFactory.createForClass(EventSponsor);


