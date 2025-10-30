import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type UserDocument = User & Document;

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true })
  email: string;

  @Prop()
  password: string;

  @Prop()
  passwordHash: string;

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

  @Prop({ type: Object })
  socialLinks: Record<string, any>;

  // Speaker-specific fields
  @Prop()
  location: string;

  @Prop({ default: 4.5 })
  rating: number;

  @Prop({ default: false })
  isPremium: boolean;

  @Prop({ type: [String], default: [] })
  expertise: string[];

        // Organizer-specific fields
        @Prop()
        logoUrl: string;

        @Prop()
        bannerUrl: string;

        @Prop({ type: [String], default: [] })
        achievements: string[];

        // Social media links
        @Prop()
        facebookLink: string;

        @Prop()
        instagramLink: string;

        @Prop()
        websiteLink: string;

        // Contact information
        @Prop()
        mobilePhone: string;
}

export const UserSchema = SchemaFactory.createForClass(User);

// Add indexes for performance
UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ role: 1 });
UserSchema.index({ isEmailVerified: 1 });

