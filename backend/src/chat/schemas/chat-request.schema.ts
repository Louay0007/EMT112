import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export enum ChatRequestStatus {
  PENDING = 'PENDING',
  ASSIGNED = 'ASSIGNED',
  CLOSED = 'CLOSED',
}

export type ChatRequestDocument = ChatRequest & Document;

@Schema({ timestamps: true })
export class ChatRequest {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true })
  userId: Types.ObjectId;

  @Prop({ required: true })
  message: string;

  @Prop({ type: String, enum: ChatRequestStatus, default: ChatRequestStatus.PENDING })
  status: ChatRequestStatus;

  @Prop({ type: Types.ObjectId, ref: 'User' })
  assigneeAdminId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'Conversation' })
  conversationId: Types.ObjectId;
}

export const ChatRequestSchema = SchemaFactory.createForClass(ChatRequest);

ChatRequestSchema.index({ status: 1 });
