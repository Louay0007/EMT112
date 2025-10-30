import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SpeakerRequestDocument = SpeakerRequest & Document;

@Schema({ timestamps: true })
export class SpeakerRequest {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  speakerId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'CongressWorkshop' })
  workshopId: Types.ObjectId;

  @Prop()
  topic: string;

  @Prop()
  workshopDescription: string;

  @Prop()
  message: string;

  @Prop()
  proposedDate: Date;

  @Prop()
  panelTitle: string;

  @Prop({ type: Number })
  expectedAudience: number;

  @Prop({ 
    type: String, 
    enum: ['pending', 'accepted', 'rejected'], 
    default: 'pending' 
  })
  status: string;
}

export const SpeakerRequestSchema = SchemaFactory.createForClass(SpeakerRequest);


