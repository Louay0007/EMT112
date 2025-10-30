import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserProfileDocument = UserProfile & Document;

@Schema({ timestamps: true })
export class UserProfile {
  @Prop({ required: true, unique: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true, enum: ['male', 'female'] })
  gender: 'male' | 'female';

  @Prop({ required: true, enum: ['USER', 'ADMIN', 'ORGANIZER', 'SPEAKER'], default: 'USER' })
  role: 'USER' | 'ADMIN' | 'ORGANIZER' | 'SPEAKER';

  @Prop()
  branch?: string;

  @Prop()
  phone?: string;

  @Prop({ maxlength: 500 })
  bio?: string;

  @Prop()
  organization?: string;

  @Prop()
  jobTitle?: string;

  @Prop()
  city?: string;

  @Prop()
  country?: string;

  @Prop()
  linkedinUrl?: string;

  @Prop()
  twitterUrl?: string;

  @Prop()
  githubUrl?: string;

  @Prop()
  websiteUrl?: string;

  @Prop()
  profilePicture?: string;

  @Prop()
  coverImage?: string;

  @Prop({ default: false })
  isEmailVerified: boolean;

  @Prop({ default: false })
  isPhoneVerified: boolean;

  @Prop()
  emailVerificationToken?: string;

  @Prop()
  emailVerificationExpires?: Date;

  @Prop()
  passwordResetToken?: string;

  @Prop()
  passwordResetExpires?: Date;

  @Prop()
  lastLoginAt?: Date;

  @Prop({ default: true })
  isActive: boolean;

  @Prop({ type: Object })
  preferences?: {
    emailNotifications: boolean;
    smsNotifications: boolean;
    marketingEmails: boolean;
    language: string;
    timezone: string;
  };

  @Prop({ type: Object })
  statistics?: {
    eventsAttended: number;
    eventsOrganized: number;
    workshopsCompleted: number;
    totalRegistrations: number;
  };
}

export const UserProfileSchema = SchemaFactory.createForClass(UserProfile);

// Indexes for better query performance
// Note: email index is automatically created by unique: true
UserProfileSchema.index({ role: 1 });
UserProfileSchema.index({ branch: 1 });
UserProfileSchema.index({ createdAt: -1 });
