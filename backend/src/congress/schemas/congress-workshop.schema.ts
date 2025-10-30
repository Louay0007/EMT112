import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type CongressWorkshopDocument = CongressWorkshop & Document;

@Schema({ timestamps: true })
export class CongressWorkshop {
  @Prop({ type: Types.ObjectId, ref: 'Congress', required: true })
  congressId: Types.ObjectId;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  capacity: number;

  @Prop()
  location: string;

  @Prop()
  startAt: Date;

  @Prop()
  endAt: Date;

  @Prop({ type: [String] })
  tags: string[];

  @Prop({ type: [String] })
  speakers: string[];

  @Prop({ type: [String] })
  facilitators: string[];
}

export const CongressWorkshopSchema = SchemaFactory.createForClass(CongressWorkshop);

// Indexes for performance
CongressWorkshopSchema.index({ congressId: 1 });
