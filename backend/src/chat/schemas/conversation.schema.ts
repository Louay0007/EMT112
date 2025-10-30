import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ConversationDocument = Conversation & Document;

@Schema({ timestamps: true })
export class Conversation {
  _id: Types.ObjectId; // Explicitly define _id for TypeScript
  @Prop({ type: [{ type: Types.ObjectId, ref: 'User' }] })
  members: Types.ObjectId[];

  @Prop({ type: String, enum: ['user_admin', 'admin_user', 'organizer_user', 'organizer_admin'], default: 'user_admin' })
  type: string;

  @Prop({ type: Boolean, default: false })
  hasAdminResponded: boolean;

  @Prop({ type: Date })
  lastAdminResponseAt?: Date;
}

export const ConversationSchema = SchemaFactory.createForClass(Conversation);
