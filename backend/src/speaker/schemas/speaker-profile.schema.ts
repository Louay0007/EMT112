import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SpeakerProfileDocument = SpeakerProfile & Document;

@Schema({ timestamps: true })
export class SpeakerProfile {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop()
  name: string;

  @Prop()
  title: string;

  @Prop()
  organization: string;

  @Prop()
  location: string;

  @Prop()
  email: string;

  @Prop()
  website: string;

  @Prop()
  photo: string;

  @Prop()
  bio: string;

  @Prop({ type: [String] })
  expertise: string[];

  @Prop({ type: [String] })
  topics: string[];

  @Prop({ type: [String] })
  achievements: string[];

  @Prop({ type: [String] })
  awards: string[];
}

export const SpeakerProfileSchema = SchemaFactory.createForClass(SpeakerProfile);

// Add unique index for userId
SpeakerProfileSchema.index({ userId: 1 }, { unique: true });

