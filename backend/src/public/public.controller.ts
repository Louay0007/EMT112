import { Controller, Get, Post, Delete, Body, Param, NotFoundException, Query, UseGuards, Req, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../user/schemas/user.schema';
import { Event, EventDocument } from '../event/schemas/event.schema';
import { EventPost, EventPostDocument } from '../event/schemas/event-post.schema';
import { SpeakerRequest, SpeakerRequestDocument } from '../speaker/schemas/speaker-request.schema';
import { EnrollmentSubmission, EnrollmentSubmissionDocument } from '../organizer/enrollment/schemas/enrollment-submission.schema';
import { EnrollmentForm, EnrollmentFormDocument } from '../organizer/enrollment/schemas/enrollment-form.schema';
import { Registration, RegistrationDocument } from '../event-registration/schemas/registration.schema';
import { EventSpeaker, EventSpeakerDocument } from '../event/schemas/event-speaker.schema';
import { EventCollaboratorInvitation, EventCollaboratorInvitationDocument } from '../organizer/schemas/event-collaborator-invitation.schema';
import { Feedback, FeedbackDocument } from '../organizer/feedback/schemas/feedback.schema';
import { Room, RoomDocument } from '../congress/schemas/room.schema';
import { RoomAssignment, RoomAssignmentDocument } from '../congress/schemas/room-assignment.schema';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { JwtService } from '@nestjs/jwt';
import { CollaboratorInvitationService } from '../organizer/services/collaborator-invitation.service';
import { CreateFeedbackDto } from '../organizer/feedback/dto/feedback.dto';

@Controller('public')
export class PublicController {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(EventPost.name) private eventPostModel: Model<EventPostDocument>,
    @InjectModel(SpeakerRequest.name) private speakerRequestModel: Model<SpeakerRequestDocument>,
    @InjectModel(EnrollmentSubmission.name) private enrollmentSubmissionModel: Model<EnrollmentSubmissionDocument>,
    @InjectModel(EnrollmentForm.name) private enrollmentFormModel: Model<EnrollmentFormDocument>,
    @InjectModel('Registration') private registrationModel: Model<RegistrationDocument>,
    @InjectModel(EventSpeaker.name) private eventSpeakerModel: Model<EventSpeakerDocument>,
    @InjectModel(EventCollaboratorInvitation.name) private invitationModel: Model<EventCollaboratorInvitationDocument>,
    @InjectModel(Feedback.name) private feedbackModel: Model<FeedbackDocument>,
    @InjectModel(Room.name) private roomModel: Model<RoomDocument>,
    @InjectModel(RoomAssignment.name) private roomAssignmentModel: Model<RoomAssignmentDocument>,
    private readonly jwtService: JwtService,
    private readonly collaboratorInvitationService: CollaboratorInvitationService,
  ) {}

  private async resolveEventObjectId(eventIdentifier: string): Promise<Types.ObjectId | null> {
    // Build search conditions for a single query
    const searchConditions: any[] = [{ slug: eventIdentifier }];
    
    // If it's a valid ObjectId, add it to the search
    if (Types.ObjectId.isValid(eventIdentifier)) {
      searchConditions.push({ _id: new Types.ObjectId(eventIdentifier) });
    }
    
    // If it's a numeric string, add numeric field searches
    const numericId = parseInt(eventIdentifier, 10);
    if (!isNaN(numericId)) {
      searchConditions.push({ id: numericId });
      searchConditions.push({ seriesId: numericId });
    }

    // Single query with all conditions
    const event = await this.eventModel.findOne({ $or: searchConditions }).select('_id').exec();
    return event ? (event._id as Types.ObjectId) : null;
  }

  @Get('organizer/:id')
  async getOrganizerProfile(@Param('id') id: string) {
    const organizer = await this.userModel.findById(id, {
      _id: 1,
      name: 1,
      bio: 1,
      organization: 1,
      title: 1,
      photo: 1,
      logoUrl: 1,
      bannerUrl: 1,
      achievements: 1,
      facebookLink: 1,
      instagramLink: 1,
      websiteLink: 1,
      location: 1,
      mobilePhone: 1,
    }).exec();

    if (!organizer) {
      throw new NotFoundException('Organizer not found');
    }

    return organizer;
  }

  @Get('organizer/:id/events')
  async getOrganizerEvents(@Param('id') id: string) {
    // Get events where the organizer is in organizerIds and status is not DRAFT
    const events = await this.eventModel.find({
      organizerIds: id,
      status: { $ne: 'DRAFT' }
    }, {
      _id: 1,
      title: 1,
      description: 1,
      date: 1,
      location: 1,
      status: 1,
      category: 1,
      type: 1,
      bannerUrl: 1,
      logoUrl: 1,
      rating: 1,
      registrationsCount: 1,
      slug: 1,
    }).sort({ date: -1 }).exec();

    // Calculate average rating from feedback for each event
    const eventsWithRatings = await Promise.all(
      events.map(async (event) => {
        const feedbackStats = await this.feedbackModel.aggregate([
          { $match: { eventId: event._id } },
          {
            $group: {
              _id: null,
              averageRating: { $avg: '$rating' },
              count: { $sum: 1 }
            }
          }
        ]);

        const rating = feedbackStats.length > 0 && feedbackStats[0].averageRating 
          ? Number(feedbackStats[0].averageRating.toFixed(1))
          : 0;

        return {
          ...event.toObject(),
          rating: rating,
          feedbackCount: feedbackStats.length > 0 ? feedbackStats[0].count : 0
        };
      })
    );

    return eventsWithRatings;
  }

  @Get('event/:slug')
  async getEventBySlug(@Param('slug') slug: string) {
    try {
      const event = await this.eventModel
        .findOne({ slug })
        .populate('organizerIds', 'name photo organization logoUrl')
        .exec();

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      // Fetch speakers from EventSpeaker collection
      const speakers = await this.eventSpeakerModel
        .find({ eventId: event._id, status: 'ACCEPTED' })
        .populate('speakerId', 'name photo title organization')
        .exec();

      // Add speakers to the event object
      const eventWithSpeakers = {
        ...event.toObject(),
        speakers: speakers.map(s => ({
          _id: s._id,
          name: s.name,
          photo: s.photo,
          title: s.title,
          bio: s.bio,
          speakerId: s.speakerId,
          status: s.status
        }))
      };

      return eventWithSpeakers;
    } catch (error) {
      console.error('Error fetching event by slug:', error);
      throw error;
    }
  }

  @Get('events/:id')
  async getEventById(@Param('id') id: string) {
    try {
      // Support ObjectId, slug, or numeric via resolver
      const objectId = await this.resolveEventObjectId(id);
      if (!objectId) {
        throw new NotFoundException('Event not found');
      }

      // Fetch event and speakers in parallel for better performance
      const [event, speakers] = await Promise.all([
        this.eventModel
          .findById(objectId)
          .populate('organizerIds', 'name photo organization logoUrl')
          .exec(),
        this.eventSpeakerModel
          .find({ eventId: objectId, status: 'ACCEPTED' })
          .populate('speakerId', 'name photo title organization')
          .exec()
      ]);

      if (!event) {
        throw new NotFoundException('Event not found');
      }

      // Add speakers to the event object
      const eventWithSpeakers = {
        ...event.toObject(),
        speakers: speakers.map(s => ({
          _id: s._id,
          name: s.name,
          photo: s.photo,
          title: s.title,
          bio: s.bio,
          speakerId: s.speakerId,
          status: s.status
        }))
      };

      return eventWithSpeakers;
    } catch (error) {
      console.error('Error fetching event by ID:', error);
      throw error;
    }
  }

  @Get('events/:id/posts')
  async listPublicEventPosts(
    @Param('id') id: string,
    @Query('before') before?: string,
    @Query('limit') limit?: string,
    @Req() req?: any,
  ) {
    const eventObjectId = await this.resolveEventObjectId(id);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const max = Math.min(parseInt(limit || '10', 10) || 10, 50);
    const filters: any = { eventId: eventObjectId, visibility: 'public' };
    if (before && Types.ObjectId.isValid(before)) {
      filters._id = { $lt: new Types.ObjectId(before) };
    }

    // Try to resolve user from Authorization header (optional)
    let viewerId: Types.ObjectId | null = null;
    try {
      const authHeader: string | undefined = req?.headers?.authorization;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.split(' ')[1];
        const payload: any = await this.jwtService.verifyAsync(token, {
          secret: process.env.JWT_SECRET,
        });
        if (payload?.id && Types.ObjectId.isValid(payload.id)) {
          viewerId = new Types.ObjectId(payload.id);
        }
      }
    } catch {}

    const pinned = await this.eventPostModel
      .find({ ...filters, pinned: true })
      .sort({ createdAt: -1 })
      .limit(3)
      .populate('authorId', 'name photo organization')
      .exec();

    const recent = await this.eventPostModel
      .find({ ...filters, pinned: { $ne: true } })
      .sort({ createdAt: -1 })
      .limit(max)
      .populate('authorId', 'name photo organization')
      .exec();

    const userId = viewerId;
    const mapItem = (p: any) => ({
      _id: p._id,
      eventId: p.eventId,
      content: p.content,
      imageUrl: p.imageUrl,
      pinned: !!p.pinned,
      visibility: p.visibility,
      likes: p.likes || 0,
      liked: userId ? (p.likedBy || []).some((x: Types.ObjectId) => x.equals(userId)) : false,
      author: p.authorId ? {
        _id: p.authorId._id,
        name: p.authorId.name,
        photo: p.authorId.photo,
        organization: p.authorId.organization,
      } : null,
      createdAt: p.createdAt,
    });

    return [
      ...pinned.map(mapItem),
      ...recent.map(mapItem),
    ];
  }

  @UseGuards(JwtAuthGuard)
  @Post('events/:eventId/posts/:postId/like')
  async likeEventPost(@Param('eventId') eventId: string, @Param('postId') postId: string, @Req() req: any) {
    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const userObjectId = new Types.ObjectId(req.user.id);
    
    // First check if user already liked this post
    const existingPost = await this.eventPostModel.findOne({
      _id: postId, 
      eventId: eventObjectId,
      likedBy: userObjectId
    }).exec();

    if (existingPost) {
      // User already liked this post, return current state
      return { likes: existingPost.likes, liked: true };
    }

    // Add user to likedBy and increment likes count
    const updated = await this.eventPostModel.findOneAndUpdate(
      { _id: postId, eventId: eventObjectId },
      {
        $addToSet: { likedBy: userObjectId },
        $inc: { likes: 1 },
      },
      { new: true }
    ).exec();

    if (!updated) {
      throw new NotFoundException('Post not found');
    }

    return { likes: updated.likes, liked: true };
  }

  @UseGuards(JwtAuthGuard)
  @Post('events/:eventId/posts/:postId/unlike')
  async unlikeEventPost(@Param('eventId') eventId: string, @Param('postId') postId: string, @Req() req: any) {
    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const userObjectId = new Types.ObjectId(req.user.id);
    
    // First check if user actually liked this post
    const existingPost = await this.eventPostModel.findOne({
      _id: postId, 
      eventId: eventObjectId,
      likedBy: userObjectId
    }).exec();

    if (!existingPost) {
      // User never liked this post, return current state
      const currentPost = await this.eventPostModel.findById(postId).exec();
      return { likes: currentPost?.likes || 0, liked: false };
    }

    // Remove user from likedBy and decrement likes count
    const updated = await this.eventPostModel.findOneAndUpdate(
      { _id: postId, eventId: eventObjectId },
      {
        $pull: { likedBy: userObjectId },
        $inc: { likes: -1 },
      },
      { new: true }
    ).exec();

    if (!updated) {
      throw new NotFoundException('Post not found');
    }

    return { likes: updated.likes, liked: false };
  }

  @Get('events/:id/speaker-requests')
  async getSpeakerRequests(@Param('id') id: string) {
    const requests = await this.speakerRequestModel.find({ eventId: id })
      .populate('speakerId', 'name email bio title organization photo')
      .exec();

    return requests;
  }

  @Get('events/:id/enrollment-form')
  async getEnrollmentForm(@Param('id') id: string) {
    const eventObjectId = await this.resolveEventObjectId(id);
    if (!eventObjectId) {
      return null;
    }

    const form = await this.enrollmentFormModel.findOne({ eventId: eventObjectId, enabled: true })
      .populate('fieldIds')
      .populate('paymentMethodIds')
      .exec();

    return form;
  }


  @Post('events/:id/enroll')
  @UseGuards(JwtAuthGuard)
  async submitEnrollment(@Param('id') id: string, @Body() enrollmentData: any, @Req() req: any) {
    const eventObjectId = await this.resolveEventObjectId(id);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const userId = req.user.id;
    if (!userId) {
      throw new BadRequestException('User authentication required');
    }

    // Check if user is already registered for this event
    const existingRegistration = await this.registrationModel.findOne({
      eventId: eventObjectId,
      userId: new Types.ObjectId(userId)
    }).exec();

    if (existingRegistration) {
      throw new ConflictException('You are already registered for this event');
    }

    // Get the enrollment form for this event
    const enrollmentForm = await this.enrollmentFormModel.findOne({
      eventId: eventObjectId,
      enabled: true
    }).exec();

    if (!enrollmentForm) {
      throw new NotFoundException('Registration form not available for this event');
    }

    // Accept both new shape { formId, answers, paymentStatus? }
    // and legacy shape where the body itself is the answers map
    const normalized = {
      formId: enrollmentForm._id,
      eventId: eventObjectId,
      userId: new Types.ObjectId(userId),
      answers: enrollmentData?.answers ?? enrollmentData,
      paymentStatus: enrollmentData?.paymentStatus || 'pending',
      status: 'PENDING'
    };

    // Create enrollment submission
    const submission = await this.enrollmentSubmissionModel.create(normalized);

    // Create registration record for organizers to see
    const registrationData = {
      eventId: eventObjectId,
      userId: new Types.ObjectId(userId),
      typeId: 1, // Default type
      status: 'PENDING',
      checkedIn: false,
      gender: (normalized.answers as any)?.gender,
      branch: (normalized.answers as any)?.branch
    };
    const registration = await this.registrationModel.create(registrationData);

    // Link the submission to the registration
    await this.enrollmentSubmissionModel.findByIdAndUpdate(
      submission._id,
      { registrationId: registration._id }
    ).exec();

    return {
      submission,
      registration,
      message: 'Registration submitted successfully'
    };
  }

  /**
   * Verify an invitation token from email link
   * Public endpoint - no auth required
   */
  @Get('invitations/verify/:token')
  async verifyInvitationToken(@Param('token') token: string) {
    const invitation = await this.invitationModel
      .findOne({ token, status: 'PENDING' })
      .populate('eventId', 'title description date location bannerUrl category type')
      .populate('inviterId', 'name organization photo')
      .exec();
    
    if (!invitation) {
      throw new NotFoundException('Invalid or expired invitation');
    }
    
    return {
      invitation: {
        _id: invitation._id,
        event: invitation.eventId,
        inviter: invitation.inviterId,
        message: invitation.message,
        createdAt: (invitation as any).createdAt,
      },
    };
  }

  /**
   * Respond to an invitation using the email token
   * Public endpoint - no auth required (token acts as authentication)
   */
  @Post('invitations/respond/:token')
  async respondToInvitationByToken(
    @Param('token') token: string,
    @Body() dto: { action: 'accept' | 'reject' },
  ) {
    if (!dto.action || !['accept', 'reject'].includes(dto.action)) {
      throw new BadRequestException('Action must be either "accept" or "reject"');
    }

    return this.collaboratorInvitationService.respondToInvitationByToken(
      token,
      dto.action,
    );
  }

  /**
   * Submit feedback for an event (attendees only)
   * Requires authentication and event registration
   */
  @Post('events/:eventId/feedback')
  @UseGuards(JwtAuthGuard)
  async submitEventFeedback(
    @Param('eventId') eventId: string,
    @Body() dto: CreateFeedbackDto,
    @Req() req: any,
  ) {
    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    // Check if user is registered for this event
    const registration = await this.registrationModel
      .findOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id),
        status: { $in: ['CONFIRMED', 'PENDING'] }
      })
      .exec();

    if (!registration) {
      throw new BadRequestException('You must be registered for this event to submit feedback');
    }

    // Check if user has already submitted feedback
    const existingFeedback = await this.feedbackModel
      .findOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id) 
      })
      .exec();

    if (existingFeedback) {
      throw new ConflictException('You have already submitted feedback for this event');
    }

    // Create feedback
    const feedback = await this.feedbackModel.create({
      eventId: eventObjectId,
      userId: new Types.ObjectId(req.user.id),
      rating: dto.rating,
      comment: dto.comment,
    });

    return {
      success: true,
      feedback: {
        id: feedback._id,
        rating: feedback.rating,
        comment: feedback.comment,
        createdAt: (feedback as any).createdAt,
      },
    };
  }

  /**
   * Get user's own feedback for an event
   * Requires authentication
   */
  @Get('events/:eventId/my-feedback')
  @UseGuards(JwtAuthGuard)
  async getMyEventFeedback(
    @Param('eventId') eventId: string,
    @Req() req: any,
  ) {
    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const feedback = await this.feedbackModel
      .findOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id) 
      })
      .exec();

    if (!feedback) {
      return null;
    }

    return {
      id: feedback._id,
      rating: feedback.rating,
      comment: feedback.comment,
      createdAt: (feedback as any).createdAt,
    };
  }

  /**
   * Get user's registration status for an event
   * Requires authentication
   */
  @Get('events/:eventId/my-registration-status')
  @UseGuards(JwtAuthGuard)
  async getMyRegistrationStatus(
    @Param('eventId') eventId: string,
    @Req() req: any,
  ) {
    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const registration = await this.registrationModel
      .findOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id)
      })
      .exec();

    if (!registration) {
      throw new NotFoundException('No registration found');
    }

    return {
      status: registration.status,
      registeredAt: (registration as any).createdAt,
      checkedIn: registration.checkedIn,
    };
  }

  /**
   * Get user's enrollment details for an event
   * Requires authentication and registration
   */
  @Get('events/:eventId/my-enrollment')
  @UseGuards(JwtAuthGuard)
  async getMyEnrollment(
    @Param('eventId') eventId: string,
    @Req() req: any,
  ) {
    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    // Check if user is registered
    const registration = await this.registrationModel
      .findOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id)
      })
      .exec();

    if (!registration) {
      throw new NotFoundException('No registration found for this event');
    }

    // Get enrollment submission details
    const enrollment = await this.enrollmentSubmissionModel
      .findOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id) 
      })
      .populate('formId')
      .exec();

    if (!enrollment) {
      throw new NotFoundException('No enrollment details found');
    }

    // Parse answers to extract workshop and room selections
    const answers = enrollment.answers || {};
    const workshopSelections = [];
    const roomPreference = null;
    
    // Extract workshop selections from answers
    Object.keys(answers).forEach(key => {
      if (key.toLowerCase().includes('workshop')) {
        const value = answers[key];
        if (Array.isArray(value)) {
          workshopSelections.push(...value);
        } else if (value) {
          workshopSelections.push(value);
        }
      }
    });

    return {
      registrationId: registration._id,
      status: registration.status,
      registeredAt: (registration as any).createdAt,
      checkedIn: registration.checkedIn,
      enrollmentDetails: {
        submissionId: enrollment._id,
        answers: enrollment.answers,
        workshopSelections,
        roomPreference: answers.roomPreference || answers.room || null,
        paymentStatus: enrollment.paymentStatus || 'pending',
        submittedAt: (enrollment as any).createdAt,
      }
    };
  }

  /**
   * Get user's workshop selections for an event
   * Requires authentication and registration
   */
  @Get('events/:eventId/my-workshops')
  @UseGuards(JwtAuthGuard)
  async getMyWorkshops(
    @Param('eventId') eventId: string,
    @Req() req: any,
  ) {
    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    // Get enrollment details
    const enrollment = await this.enrollmentSubmissionModel
      .findOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id) 
      })
      .exec();

    if (!enrollment) {
      throw new NotFoundException('No enrollment found');
    }

    const answers = enrollment.answers || {};
    const workshopSelections = [];
    
    // Extract workshop selections
    Object.keys(answers).forEach(key => {
      if (key.toLowerCase().includes('workshop')) {
        const value = answers[key];
        if (Array.isArray(value)) {
          workshopSelections.push(...value.map(w => ({ name: w, selected: true })));
        } else if (value) {
          workshopSelections.push({ name: value, selected: true });
        }
      }
    });

    return {
      workshops: workshopSelections,
      totalSelected: workshopSelections.length,
    };
  }

  /**
   * Get user's room assignment for an event
   * Requires authentication and registration
   */
  @Get('events/:eventId/my-room')
  @UseGuards(JwtAuthGuard)
  async getMyRoom(
    @Param('eventId') eventId: string,
    @Req() req: any,
  ) {
    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    // Check if user is registered for this event
    const registration = await this.registrationModel
      .findOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id),
        status: { $in: ['CONFIRMED', 'PENDING'] }
      })
      .exec();

    if (!registration) {
      throw new NotFoundException('No registration found for this event');
    }

    // Get room assignment from the rooming system
    const roomAssignment = await this.roomAssignmentModel
      .findOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id),
        status: 'ASSIGNED'
      })
      .populate('roomId', 'name gender capacity')
      .exec();

    // Get enrollment details for preferences
    const enrollment = await this.enrollmentSubmissionModel
      .findOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id) 
      })
      .exec();

    const answers = enrollment?.answers || {};

    // Get roommates if room is assigned
    let roommates = [];
    if (roomAssignment) {
      const allRoomAssignments = await this.roomAssignmentModel
        .find({ 
          roomId: roomAssignment.roomId,
          status: 'ASSIGNED',
          userId: { $ne: new Types.ObjectId(req.user.id) } // Exclude current user
        })
        .populate('userId', 'name email')
        .exec();
      
      roommates = allRoomAssignments.map(assignment => ({
        name: (assignment.userId as any)?.name || 'Unknown',
        email: (assignment.userId as any)?.email
      }));
    }
    
    return {
      roomPreference: answers.roomPreference || answers.room || null,
      roomAssignment: roomAssignment ? (roomAssignment.roomId as any)?.name : null,
      roomDetails: roomAssignment ? {
        name: (roomAssignment.roomId as any)?.name,
        gender: (roomAssignment.roomId as any)?.gender,
        capacity: (roomAssignment.roomId as any)?.capacity
      } : null,
      roommates: roommates,
      specialRequests: answers.specialRequests || answers.roomRequests || null,
      assignmentStatus: roomAssignment ? 'ASSIGNED' : 'PENDING',
    };
  }

  /**
   * Cancel/Delete user's registration for an event
   * Requires authentication and existing registration
   */
  @Delete('events/:eventId/my-registration')
  @UseGuards(JwtAuthGuard)
  async cancelMyRegistration(
    @Param('eventId') eventId: string,
    @Req() req: any,
  ) {
    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    // Check if user has a registration
    const registration = await this.registrationModel
      .findOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id)
      })
      .exec();

    if (!registration) {
      throw new NotFoundException('No registration found for this event');
    }

    // Delete enrollment submission first
    await this.enrollmentSubmissionModel
      .deleteOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id) 
      })
      .exec();

    // Delete registration record
    await this.registrationModel
      .deleteOne({ 
        eventId: eventObjectId, 
        userId: new Types.ObjectId(req.user.id) 
      })
      .exec();

    return {
      success: true,
      message: 'Registration successfully canceled',
      deletedAt: new Date(),
    };
  }
}