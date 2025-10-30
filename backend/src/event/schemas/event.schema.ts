import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EventDocument = Event & Document;

@Schema({ timestamps: true, versionKey: false })
export class Event {
  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  description: string;

  @Prop({ required: true })
  date: Date;

  @Prop({ required: true })
  location: string;

  @Prop()
  capacity: number;

  @Prop({ 
    type: String, 
    enum: ['DRAFT', 'PUBLISHED', 'CANCELLED', 'COMPLETED'], 
    default: 'DRAFT' 
  })
  status: string;

  @Prop({ type: Object })
  agenda: Record<string, any>;

  @Prop({ type: Object })
  resources: Record<string, any>;

  @Prop({ 
    type: String, 
    enum: ['CS', 'RAS', 'IAS', 'WIE', 'CONGRESS'] 
  })
  category: string;

  @Prop({ 
    type: String, 
    enum: ['CONGRESS', 'CONFERENCE', 'HACKATHON', 'NORMAL', 'ONLINE'] 
  })
  type: string;

  @Prop()
  eventTag: string;


  @Prop()
  seriesId: number;

  @Prop({ default: false })
  checkedIn: boolean;

  @Prop()
  checkedInAt: Date;

  @Prop({ required: true })
  slug: string;

  @Prop({ type: Object })
  pageContent: Record<string, any>;

  @Prop({ type: Object })
  pageSettings: Record<string, any>;

  @Prop()
  facebookLink: string;

  @Prop()
  websiteLink: string;

  @Prop({ default: false })
  isFeatured: boolean;

  @Prop({ default: 0 })
  popularityScore: number;

  @Prop({ default: false })
  online: boolean;

  @Prop()
  bannerUrl: string;

  @Prop()
  logoUrl: string;

  @Prop()
  programImageUrl: string;

  @Prop()
  priceAmount: number;

  @Prop({ default: 'Dt' })
  priceCurrency: string;

  @Prop({ default: false })
  isFree: boolean;

  @Prop({ default: 0 })
  rating: number;

  @Prop({ default: 0 })
  reviews: number;

  @Prop({ type: Object })
  sponsors: Record<string, any>;

  // Embedded organizers
  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }] })
  organizerIds: Types.ObjectId[];

  // Embedded speakers
  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }] })
  speakerIds: Types.ObjectId[];

  // Registration settings
  @Prop({ default: true })
  registrationOpen: boolean;

  @Prop()
  registrationCloseDate: Date;

  @Prop()
  registrationOpenDate: Date;
}

export const EventSchema = SchemaFactory.createForClass(Event);

// Add indexes for performance
EventSchema.index({ slug: 1 }, { unique: true });
EventSchema.index({ date: 1 });
EventSchema.index({ status: 1 });
EventSchema.index({ category: 1 });
EventSchema.index({ type: 1 });
EventSchema.index({ organizerIds: 1 });
EventSchema.index({ speakerIds: 1 });

