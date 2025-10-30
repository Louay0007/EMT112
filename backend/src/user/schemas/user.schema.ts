import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  password: string;

  @Prop({ required: true })
  name: string;

  @Prop({ 
    type: String, 
    enum: ['USER', 'ADMIN', 'ORGANIZER', 'SPEAKER'], 
    default: 'USER' 
  })
  role: string;

  @Prop({ default: false })
  isEmailVerified: boolean;

  @Prop()
  otp: string;

  @Prop()
  otpExpires: Date;

  @Prop()
  resetToken: string;

  @Prop()
  resetTokenExpires: Date;

  @Prop()
  passwordResetAt: Date;

  @Prop()
  resetPasswordToken: string;

  @Prop()
  resetPasswordExpires: Date;

  @Prop()
  bio: string;

  @Prop()
  photo: string;

  @Prop()
  organization: string;

  @Prop()
  title: string;

  @Prop()
  gender: string;

  @Prop()
  branch: string;

  @Prop()
  phone: string;

  @Prop()
  city: string;

  @Prop()
  country: string;

  @Prop()
  linkedinUrl: string;

  @Prop()
  twitterUrl: string;

  @Prop()
  githubUrl: string;

  @Prop()
  websiteUrl: string;

  @Prop({ type: Object })
  socialLinks: Record<string, any>;

  @Prop({ type: Object, default: {} })
  preferences: {
    emailNotifications?: boolean;
    smsNotifications?: boolean;
    marketingEmails?: boolean;
    language?: string;
    timezone?: string;
  };

  @Prop({ default: true })
  isActive: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Add indexes for performance
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ role: 1 });
UserSchema.index({ isEmailVerified: 1 });

