import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CongressDocument = Congress & Document;

@Schema({ timestamps: true })
export class Congress {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true })
  eventId: Types.ObjectId;

  @Prop({ required: true })
  logo: string;

  @Prop({ required: true })
  banner: string;

  @Prop({ default: 1 })
  maxWorkshopsPerUser: number;
}

export const CongressSchema = SchemaFactory.createForClass(Congress);

// Add unique index for eventId after schema creation
CongressSchema.index({ eventId: 1 }, { unique: true });
