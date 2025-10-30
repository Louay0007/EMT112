import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type OrganizerRegistrationDocument = OrganizerRegistration & Document;

@Schema({ timestamps: true })
export class OrganizerRegistration {
  // Basic Information
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true })
  location: string;

  @Prop({ required: true })
  mobilePhone: string;

  @Prop()
  bio: string;

  // Media Links
  @Prop()
  logoUrl: string;

  @Prop()
  bannerUrl: string;

  // Achievements
  @Prop({ type: [String], default: [] })
  achievements: string[];

  // Social Media Links
  @Prop()
  facebookLink: string;

  @Prop()
  instagramLink: string;

  @Prop()
  websiteLink: string;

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

export const OrganizerRegistrationSchema = SchemaFactory.createForClass(OrganizerRegistration);

// Add unique index for email
OrganizerRegistrationSchema.index({ email: 1 }, { unique: true });
