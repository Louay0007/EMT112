import { 
  Injectable, 
  NotFoundException, 
  BadRequestException, 
  ForbiddenException,
  Logger,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { EventCollaboratorInvitation, EventCollaboratorInvitationDocument } from '../schemas/event-collaborator-invitation.schema';
import { Event, EventDocument } from '../../event/schemas/event.schema';
import { User, UserDocument } from '../../user/schemas/user.schema';
import { EmailService } from '../../notifications/email.service';
import { InviteCollaboratorDto, InviteCollaboratorByEmailDto } from '../dto/collaborator-invitation.dto';
import * as crypto from 'crypto';

/**
 * Service for managing event collaborator invitations
 * Handles invitation creation, acceptance, rejection, and related operations
 */
@Injectable()
export class CollaboratorInvitationService {
  private readonly logger = new Logger(CollaboratorInvitationService.name);

  constructor(
    @InjectModel(EventCollaboratorInvitation.name)
    private invitationModel: Model<EventCollaboratorInvitationDocument>,
    @InjectModel(Event.name)
    private eventModel: Model<EventDocument>,
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
    private emailService: EmailService,
  ) {}

  /**
   * Invite collaborators by their user IDs
   */
  async inviteCollaborators(
    eventId: string,
    inviterId: string,
    dto: InviteCollaboratorDto,
  ): Promise<{
    success: boolean;
    invitationsSent: number;
    invitations: EventCollaboratorInvitationDocument[];
    skipped: { userId: string; reason: string }[];
  }> {
    // Validate event exists
    const event = await this.eventModel.findById(eventId);
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Verify inviter is an organizer of this event
    const isOrganizer = event.organizerIds.some(
      (id) => id.toString() === inviterId
    );
    if (!isOrganizer) {
      throw new ForbiddenException(
        'Only event organizers can invite collaborators'
      );
    }

    // Get inviter information
    const inviter = await this.userModel.findById(inviterId);
    if (!inviter) {
      throw new NotFoundException('Inviter not found');
    }

    const invitations: EventCollaboratorInvitationDocument[] = [];
    const skipped: { userId: string; reason: string }[] = [];

    for (const inviteeId of dto.inviteeIds) {
      try {
        const result = await this.createSingleInvitation(
          event,
          inviter,
          inviteeId,
          dto.message,
        );

        if (result.invitation) {
          invitations.push(result.invitation);
        } else if (result.skipped) {
          skipped.push(result.skipped);
        }
      } catch (error) {
        this.logger.error(
          `Failed to invite user ${inviteeId}: ${error.message}`
        );
        skipped.push({
          userId: inviteeId,
          reason: error.message || 'Unknown error',
        });
      }
    }

    this.logger.log(
      `Sent ${invitations.length} invitations for event ${eventId}`
    );

    return {
      success: true,
      invitationsSent: invitations.length,
      invitations,
      skipped,
    };
  }

  /**
   * Invite collaborators by their email addresses
   */
  async inviteCollaboratorsByEmail(
    eventId: string,
    inviterId: string,
    dto: InviteCollaboratorByEmailDto,
  ): Promise<ReturnType<typeof this.inviteCollaborators>> {
    // Find users with ORGANIZER role matching the provided emails
    const users = await this.userModel.find({
      email: { $in: dto.emails },
      role: 'ORGANIZER',
    });

    if (users.length === 0) {
      throw new BadRequestException(
        'No organizer accounts found with the provided email addresses'
      );
    }

    const inviteeIds = users.map((u) => u._id.toString());
    const notFoundEmails = dto.emails.filter(
      (email) => !users.some((u) => u.email === email)
    );

    const result = await this.inviteCollaborators(eventId, inviterId, {
      inviteeIds,
      message: dto.message,
    });

    // Add not found emails to skipped list
    if (notFoundEmails.length > 0) {
      result.skipped.push(
        ...notFoundEmails.map((email) => ({
          userId: email,
          reason: 'No organizer account found with this email',
        }))
      );
    }

    return result;
  }

  /**
   * Get all pending invitations for a specific user
   */
  async getMyInvitations(
    userId: string
  ): Promise<EventCollaboratorInvitationDocument[]> {
    const invitations = await this.invitationModel
      .find({
        inviteeId: new Types.ObjectId(userId),
        status: 'PENDING',
      })
      .populate('eventId', 'title description date location bannerUrl category type')
      .populate('inviterId', 'name photo organization')
      .sort({ createdAt: -1 })
      .exec();

    return invitations;
  }

  /**
   * Respond to an invitation (accept or reject)
   */
  async respondToInvitation(
    invitationId: string,
    userId: string,
    action: 'accept' | 'reject',
  ): Promise<{
    success: boolean;
    status: string;
    message: string;
  }> {
    const invitation = await this.invitationModel
      .findById(invitationId)
      .populate('eventId')
      .populate('inviterId', 'email name');

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    // Verify the invitation is for this user
    if (invitation.inviteeId.toString() !== userId) {
      throw new ForbiddenException('This invitation is not for you');
    }

    // Check if already responded
    if (invitation.status !== 'PENDING') {
      throw new BadRequestException(
        `This invitation has already been ${invitation.status.toLowerCase()}`
      );
    }

    // Update invitation status
    invitation.status = action === 'accept' ? 'ACCEPTED' : 'REJECTED';
    invitation.respondedAt = new Date();
    await invitation.save();

    if (action === 'accept') {
      // Add user to event organizers
      await this.eventModel.findByIdAndUpdate(
        invitation.eventId,
        { $addToSet: { organizerIds: new Types.ObjectId(userId) } }
      );

      // Send notification to original inviter
      const eventDoc = invitation.eventId as any;
      const inviterDoc = invitation.inviterId as any;
      const invitee = await this.userModel.findById(userId);

      if (inviterDoc.email && eventDoc.title && invitee) {
        try {
          await this.emailService.sendInvitationAcceptedNotification({
            organizerEmail: inviterDoc.email,
            organizerName: inviterDoc.name,
            collaboratorName: invitee.name,
            eventTitle: eventDoc.title,
          });
        } catch (error) {
          this.logger.error('Failed to send acceptance notification', error);
        }
      }

      this.logger.log(
        `User ${userId} accepted invitation ${invitationId} for event ${invitation.eventId}`
      );

      return {
        success: true,
        status: 'ACCEPTED',
        message: 'You are now a collaborator on this event!',
      };
    } else {
      this.logger.log(
        `User ${userId} rejected invitation ${invitationId} for event ${invitation.eventId}`
      );

      return {
        success: true,
        status: 'REJECTED',
        message: 'Invitation declined',
      };
    }
  }

  /**
   * Respond to invitation using email token
   */
  async respondToInvitationByToken(
    token: string,
    action: 'accept' | 'reject',
  ): Promise<ReturnType<typeof this.respondToInvitation>> {
    const invitation = await this.invitationModel.findOne({ token });

    if (!invitation) {
      throw new NotFoundException('Invalid or expired invitation token');
    }

    return this.respondToInvitation(
      invitation._id.toString(),
      invitation.inviteeId.toString(),
      action,
    );
  }

  /**
   * Get all invitations for a specific event
   */
  async getEventInvitations(
    eventId: string,
    organizerId: string,
  ): Promise<EventCollaboratorInvitationDocument[]> {
    const event = await this.eventModel.findById(eventId);
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Verify user is an organizer of this event
    const isOrganizer = event.organizerIds.some(
      (id) => id.toString() === organizerId
    );
    if (!isOrganizer) {
      throw new ForbiddenException('Not authorized to view invitations');
    }

    const invitations = await this.invitationModel
      .find({ eventId: new Types.ObjectId(eventId) })
      .populate('inviteeId', 'name email photo organization')
      .populate('inviterId', 'name')
      .sort({ createdAt: -1 })
      .exec();

    return invitations;
  }

  /**
   * Cancel a pending invitation (only by the inviter or event organizer)
   */
  async cancelInvitation(
    invitationId: string,
    userId: string,
  ): Promise<{ success: boolean; message: string }> {
    const invitation = await this.invitationModel.findById(invitationId);

    if (!invitation) {
      throw new NotFoundException('Invitation not found');
    }

    // Only inviter can cancel
    if (invitation.inviterId.toString() !== userId) {
      throw new ForbiddenException('Only the inviter can cancel this invitation');
    }

    if (invitation.status !== 'PENDING') {
      throw new BadRequestException('Can only cancel pending invitations');
    }

    invitation.status = 'CANCELLED';
    await invitation.save();

    this.logger.log(`Invitation ${invitationId} cancelled by user ${userId}`);

    return {
      success: true,
      message: 'Invitation cancelled successfully',
    };
  }

  /**
   * Helper method to create a single invitation
   */
  private async createSingleInvitation(
    event: EventDocument,
    inviter: UserDocument,
    inviteeId: string,
    message?: string,
  ): Promise<{
    invitation?: EventCollaboratorInvitationDocument;
    skipped?: { userId: string; reason: string };
  }> {
    // Validate invitee exists and is an ORGANIZER
    const invitee = await this.userModel.findById(inviteeId);
    if (!invitee) {
      return {
        skipped: {
          userId: inviteeId,
          reason: 'User not found',
        },
      };
    }

    if (invitee.role !== 'ORGANIZER') {
      return {
        skipped: {
          userId: inviteeId,
          reason: 'User is not an organizer',
        },
      };
    }

    // Check if already an organizer of this event
    if (event.organizerIds.some((id) => id.toString() === inviteeId)) {
      return {
        skipped: {
          userId: inviteeId,
          reason: 'Already a collaborator on this event',
        },
      };
    }

    // Check for existing pending invitation
    const existingInvitation = await this.invitationModel.findOne({
      eventId: event._id,
      inviteeId: new Types.ObjectId(inviteeId),
      status: 'PENDING',
    });

    if (existingInvitation) {
      return {
        skipped: {
          userId: inviteeId,
          reason: 'Invitation already sent',
        },
      };
    }

    // Generate unique token
    const token = crypto.randomBytes(32).toString('hex');

    // Create invitation
    const invitation = await this.invitationModel.create({
      eventId: event._id,
      inviterId: inviter._id,
      inviteeId: new Types.ObjectId(inviteeId),
      message,
      token,
      status: 'PENDING',
    });

    // Send email notification
    try {
      await this.emailService.sendCollaboratorInvitation({
        inviteeEmail: invitee.email,
        inviteeName: invitee.name,
        inviterName: inviter.name,
        eventTitle: event.title,
        eventDate: event.date,
        eventLocation: event.location,
        token,
        message,
      });
    } catch (error) {
      this.logger.error(
        `Failed to send invitation email to ${invitee.email}`,
        error
      );
      // Don't fail the invitation creation if email fails
    }

    return { invitation };
  }
}
