import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EventCollaboratorInvitationDocument = EventCollaboratorInvitation & Document;

/**
 * Schema for managing event collaborator invitations
 * Allows organizers to invite other organizers to collaborate on events
 */
@Schema({ timestamps: true, versionKey: false })
export class EventCollaboratorInvitation {
  @Prop({ type: Types.ObjectId, ref: 'Event', required: true, index: true })
  eventId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  inviterId: Types.ObjectId; // The organizer who sent the invitation

  @Prop({ type: Types.ObjectId, ref: 'User', required: true, index: true })
  inviteeId: Types.ObjectId; // The organizer receiving the invitation

  @Prop({ 
    type: String, 
    enum: ['PENDING', 'ACCEPTED', 'REJECTED', 'CANCELLED'], 
    default: 'PENDING',
    index: true
  })
  status: string;

  @Prop({ type: String, maxlength: 500 })
  message: string; // Optional personal message from the inviter

  @Prop({ type: Date })
  respondedAt: Date; // Timestamp when the invitee responded

  @Prop({ type: String, unique: true, sparse: true, index: true })
  token: string; // Unique token for email link verification
}

export const EventCollaboratorInvitationSchema = SchemaFactory.createForClass(EventCollaboratorInvitation);

// Compound indexes for efficient queries
EventCollaboratorInvitationSchema.index({ eventId: 1, inviteeId: 1 });
EventCollaboratorInvitationSchema.index({ inviteeId: 1, status: 1 });
EventCollaboratorInvitationSchema.index({ inviterId: 1, createdAt: -1 });
