import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type SpeakerRegistrationDocument = SpeakerRegistration & Document;

@Schema({ timestamps: true })
export class SpeakerRegistration {
  // Basic Information
  @Prop({ required: true })
  fullName: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true })
  title: string; // Professional title

  @Prop({ required: true })
  organization: string;

  @Prop()
  location: string;

  @Prop()
  website: string;

  @Prop()
  photo: string; // Profile photo URL

  @Prop({ required: true })
  bio: string;

  // Professional Information
  @Prop({ type: [String], required: true })
  expertise: string[]; // Areas of expertise

  @Prop({ type: [String], default: [] })
  topics: string[]; // Speaking topics

  @Prop({ type: [String], default: [] })
  achievements: string[];

  @Prop({ type: [String], default: [] })
  awards: string[];

  // Legacy field for backward compatibility
  @Prop()
  profession: string;

  @Prop()
  trainingCertificationsLink: string;

  // Registration Status
  @Prop({ 
    type: String, 
    enum: ['PENDING', 'ACCEPTED', 'REJECTED'], 
    default: 'PENDING' 
  })
  status: string;

  @Prop()
  adminNotes: string;
}

export const SpeakerRegistrationSchema = SchemaFactory.createForClass(SpeakerRegistration);

// Add unique index for email
SpeakerRegistrationSchema.index({ email: 1 }, { unique: true });
