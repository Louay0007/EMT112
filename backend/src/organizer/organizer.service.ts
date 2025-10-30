import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Event, EventDocument } from '../event/schemas/event.schema';
import { EventPost, EventPostDocument } from '../event/schemas/event-post.schema';
import { EventSponsor, EventSponsorDocument } from '../event/schemas/event-sponsor.schema';
import { EventSpeaker, EventSpeakerDocument } from '../event/schemas/event-speaker.schema';
import { Registration, RegistrationDocument } from '../event-registration/schemas/registration.schema';
import { EnrollmentSubmission, EnrollmentSubmissionDocument } from './enrollment/schemas/enrollment-submission.schema';
import { User, UserDocument } from '../user/schemas/user.schema';
import { SpeakerRequest, SpeakerRequestDocument } from '../speaker/schemas/speaker-request.schema';
import { SpeakerProfile, SpeakerProfileDocument } from '../speaker/schemas/speaker-profile.schema';
import { Feedback, FeedbackDocument } from './feedback/schemas/feedback.schema';
import { EventStatus } from '../common/enums/event.enum';

@Injectable()
export class OrganizerService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(EventPost.name) private eventPostModel: Model<EventPostDocument>,
    @InjectModel(EventSponsor.name) private eventSponsorModel: Model<EventSponsorDocument>,
    @InjectModel(EventSpeaker.name) private eventSpeakerModel: Model<EventSpeakerDocument>,
    @InjectModel(Registration.name) private registrationModel: Model<RegistrationDocument>,
    @InjectModel(EnrollmentSubmission.name) private enrollmentSubmissionModel: Model<EnrollmentSubmissionDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(SpeakerRequest.name) private speakerRequestModel: Model<SpeakerRequestDocument>,
    @InjectModel(SpeakerProfile.name) private speakerProfileModel: Model<SpeakerProfileDocument>,
    @InjectModel(Feedback.name) private feedbackModel: Model<FeedbackDocument>,
  ) {
    // Set up automatic event completion check every hour
    setInterval(() => {
      this.autoCompleteEvents();
    }, 60 * 60 * 1000); // 1 hour
  }

  /**
   * Automatically complete events that have passed their date
   */
  private async autoCompleteEvents() {
    try {
      const now = new Date();
      console.log('🔄 Auto-completing events that have passed their date...');

      // Find all published events that have passed their date but are not completed
      const expiredEvents = await this.eventModel.find({
        status: 'PUBLISHED',
        date: { $lt: now },
      }).exec();

      console.log(`Found ${expiredEvents.length} expired events to complete`);

      // Update expired events to COMPLETED and close registrations
      const updatePromises = expiredEvents.map(event => 
        this.eventModel.findByIdAndUpdate(
          event._id,
          {
            $set: {
              status: 'COMPLETED',
              registrationOpen: false,
            }
          },
          { new: true }
        ).exec()
      );

      const updatedEvents = await Promise.all(updatePromises);
      console.log(`✅ Auto-completed ${updatedEvents.length} events`);

      return updatedEvents;
    } catch (error) {
      console.error('❌ Error in auto-completing events:', error);
    }
  }

  /**
   * Check if registrations can be opened for an event
   */
  canOpenRegistrations(event: any): boolean {
    // Can't reopen registrations for completed events
    if (event.status === 'COMPLETED') {
      return false;
    }

    // Can't open if event date has passed
    if (new Date(event.date) < new Date()) {
      return false;
    }

    return true;
  }

  /**
   * Manually complete an event (for organizers)
   */
  async completeEvent(eventId: string, organizerId: string) {
    const event = await this.findEventById(eventId, organizerId);
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    if (event.status === 'COMPLETED') {
      throw new BadRequestException('Event is already completed');
    }

    return await this.eventModel.findByIdAndUpdate(
      eventId,
      {
        $set: {
          status: 'COMPLETED',
          registrationOpen: false,
        }
      },
      { new: true }
    ).exec();
  }

  // Helper method to process events with counts
  private async processEventsWithCounts(events: any[]) {
    const eventsWithCounts = await Promise.all(
      events.map(async (event) => {
        const [registrationCount, speakerCount] = await Promise.all([
          this.registrationModel.countDocuments({ eventId: event._id }).exec(),
          this.eventSpeakerModel.countDocuments({ eventId: event._id }).exec(),
        ]);

        return {
          ...event.toObject(),
          registrationsCount: registrationCount,
          speakersCount: speakerCount,
        };
      })
    );

    return eventsWithCounts;
  }

  
  // Validate and convert string to ObjectId
  private ensureObjectId(id: string, fieldName: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`Invalid ${fieldName}`);
    }
    return new Types.ObjectId(id);
  }

  // Helper method to find event by ID (handles both ObjectId and numeric IDs)
  private async findEventById(eventId: string, organizerId: string) {
    const mongoOrganizerId = this.ensureObjectId(organizerId, 'organizerId');
    
    console.log('findEventById - eventId:', eventId, 'organizerId:', organizerId);
    console.log('findEventById - mongoOrganizerId:', mongoOrganizerId);
    
    if (Types.ObjectId.isValid(eventId)) {
      console.log('findEventById - Using ObjectId search');
      // If it's a valid ObjectId, use it directly
      const event = await this.eventModel.findOne({
        _id: new Types.ObjectId(eventId),
        organizerIds: { $in: [mongoOrganizerId] }
      }).exec();
      console.log('findEventById - ObjectId search result:', event ? 'Found' : 'Not found');
      return event;
    } else {
      console.log('findEventById - Using multi-field search for:', eventId);
      // Search by slug, numeric id, or seriesId
      const searchConditions = [];
      
      // Check if it's a numeric value
      const numericId = parseInt(eventId);
      if (!isNaN(numericId)) {
        searchConditions.push({ id: numericId });
        searchConditions.push({ seriesId: numericId });
      }
      
      // Always include slug search
      searchConditions.push({ slug: eventId });
      
      const event = await this.eventModel.findOne({
        $or: searchConditions,
        organizerIds: { $in: [mongoOrganizerId] }
      }).exec();
      
      console.log('findEventById - Multi-field search result:', event ? 'Found' : 'Not found');
      if (event) {
        console.log('findEventById - Found event:', event.title, 'with id:', event.id, 'slug:', event.slug);
      }
      return event;
    }
  }

  async createEvent(organizerId: string, eventData: any) {
    console.log('🔄 createEvent called with:', { organizerId, eventDataKeys: Object.keys(eventData) });

    const slug = eventData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).substring(2, 8);

    // Extract sponsors and speakers from eventData
    const { sponsors, speakers, ...eventFields } = eventData;

    console.log('🔄 Extracted data:', { sponsors, speakers, eventFieldsKeys: Object.keys(eventFields) });
    
    const event = await this.eventModel.create({
      ...eventFields,
      slug,
      organizerIds: [this.ensureObjectId(organizerId, 'organizerId')],
    });

    // Handle sponsors if provided
    if (sponsors && sponsors.length > 0) {
      await this.eventSponsorModel.create(
        sponsors.map((sponsor: any) => ({
          eventId: event._id,
          ...sponsor,
        }))
      );
    }

    // Handle speakers if provided
    if (speakers && speakers.length > 0) {
      console.log('🔄 Creating speakers for event:', speakers.length);

      // Create EventSpeaker documents for each speaker
      // Since speakers from the form don't have user IDs, we need to handle them differently
      // For now, we'll create EventSpeaker records without speakerId (which violates the schema)
      // TODO: Either create User records for speakers or modify the schema

      const speakerDocuments = await Promise.all(
        speakers.map(async (speaker: any) => {
          // For speakers without speakerId, we'll create a placeholder or skip the speakerId requirement
          // This is a temporary solution - ideally speakers should reference existing users
          const speakerData: any = {
            eventId: event._id,
            name: speaker.name,
            photo: speaker.photo,
            title: speaker.title,
            bio: speaker.bio,
            status: 'ACCEPTED' // Default status for speakers added during event creation
          };

          // If speaker has an ID (existing user) or is not marked as manual, use it
          if (speaker.id || speaker.speakerId) {
            speakerData.speakerId = speaker.id || speaker.speakerId;
          }
          // For manual speakers (isManual: true), we don't set speakerId
          // This distinguishes them from registered speakers who have user accounts

          return speakerData;
        })
      );

      console.log('🔄 Speaker documents to create:', speakerDocuments);

      // Create speakers individually to handle errors gracefully
      const createdSpeakers = [];
      for (let i = 0; i < speakerDocuments.length; i++) {
        const speakerDoc = speakerDocuments[i];
        console.log(`🔄 Creating speaker ${i + 1}/${speakerDocuments.length}:`, speakerDoc.name);

        try {
          const created = await this.eventSpeakerModel.create(speakerDoc);
          createdSpeakers.push(created);
          console.log(`✅ Speaker ${i + 1} created successfully:`, created._id);
        } catch (speakerError) {
          console.error(`❌ Failed to create speaker ${i + 1}:`, speakerError.message);
          console.error(`❌ Speaker data that failed:`, speakerDoc);

          // Provide specific error messages based on error type
          if (speakerError.name === 'ValidationError') {
            const validationErrors = speakerError.errors as any;
            console.error(`❌ Validation errors:`, Object.values(validationErrors).map((e: any) => e.message));
          } else if (speakerError.code === 11000) {
            console.error(`❌ Duplicate key error - speaker already exists`);
          } else {
            console.error(`❌ Unexpected error:`, speakerError);
          }

          // Don't fail the entire event creation if one speaker fails
          // Continue creating other speakers
        }
      }

      console.log('✅ All speakers processed. Created:', createdSpeakers.length);
      if (createdSpeakers.length < speakerDocuments.length) {
        console.warn(`⚠️  Warning: Only ${createdSpeakers.length}/${speakerDocuments.length} speakers were created successfully`);
      }
    }

    return event;
  }

  async publishEvent(eventId: string, organizerId: string) {
    const event = await this.findEventById(eventId, organizerId);
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return this.eventModel.findByIdAndUpdate(
      event._id,
      { status: EventStatus.PUBLISHED },
      { new: true }
    ).exec();
  }

  async getEventById(eventId: string, organizerId: string) {
    try {
      console.log('Getting event by ID:', eventId, 'for organizer:', organizerId);
      
      const event = await this.findEventById(eventId, organizerId);
      
      if (!event) {
        // Gracefully return null if not found to support empty state in frontend
        return null;
      }

      console.log('Found event:', event.title);

      // Get related data
      const [sponsors, speakers, registrationCount, speakerCount] = await Promise.all([
        this.eventSponsorModel.find({ eventId: event._id }).exec(),
        this.eventSpeakerModel.find({ eventId: event._id }).exec(),
        this.registrationModel.countDocuments({ eventId: event._id }).exec(),
        this.eventSpeakerModel.countDocuments({ eventId: event._id }).exec(),
      ]);


      return {
        ...event.toObject(),
        sponsors,
        speakers,
        registrationsCount: registrationCount,
        speakersCount: speakerCount,
      };
    } catch (error) {
      console.error('Error in getEventById:', error);
      throw error;
    }
  }

  async getOrganizerEvents(organizerId: string) {
    try {
      console.log('Getting events for organizer:', organizerId);
      
      // Convert organizerId to ObjectId
      const mongoOrganizerId = this.ensureObjectId(organizerId, 'organizerId');
      
      // Debug: List all events in database
      const allEvents = await this.eventModel.find({}).limit(10).exec();
      console.log('All events in database:', allEvents.length);
      allEvents.forEach((event, index) => {
        console.log(`Event ${index + 1}: id=${event.id}, seriesId=${event.seriesId}, title=${event.title}, organizerIds=${event.organizerIds}`);
      });
      
      const events = await this.eventModel.find({
        organizerIds: { $in: [mongoOrganizerId] }
      }).exec();

      console.log('Found events for organizer:', events.length);
      
      // If no events found, return empty list with counts
      if (events.length === 0) {
        return this.processEventsWithCounts([]);
      }

      return this.processEventsWithCounts(events);
    } catch (error) {
      console.error('Error in getOrganizerEvents:', error);
      throw error;
    }
  }

  async updateEvent(eventId: string, organizerId: string, updateData: any) {
    console.log('🔄 updateEvent called with:', { eventId, organizerId, updateDataKeys: Object.keys(updateData) });

    try {
      const event = await this.findEventById(eventId, organizerId);

      if (!event) {
        console.log('❌ Event not found for:', { eventId, organizerId });
        throw new NotFoundException('Event not found');
      }

      console.log('✅ Found event:', event._id, event.title);

      // Remove speakers and sponsors from updateData as they are handled separately
      const { speakers, sponsors, ...eventUpdateData } = updateData;

      console.log('🔄 Updating event with data:', eventUpdateData);

      const updated = await this.eventModel.findByIdAndUpdate(
        event._id,
        eventUpdateData,
        { new: true }
      ).exec();

      console.log('✅ Event updated successfully:', updated?._id);
  
      // Handle sponsors
      if (updateData.sponsors) {
        console.log('🔄 Handling sponsors update:', updateData.sponsors);
        await this.eventSponsorModel.deleteMany({ eventId: event._id }).exec();
        if (updateData.sponsors.length > 0) {
          await this.eventSponsorModel.create(
            updateData.sponsors.map((sponsor: any) => ({
              eventId: event._id,
              ...sponsor,
            }))
          );
        }
      }
  
      // Handle speakers
      if (updateData.speakers) {
        console.log('🔄 Handling speakers update:', updateData.speakers);
        console.log('🔄 Speakers count:', updateData.speakers.length);
        console.log('🔄 Event _id for speakers:', event._id);

        await this.eventSpeakerModel.deleteMany({ eventId: event._id }).exec();
        console.log('🔄 Deleted existing speakers for event:', event._id);

        if (updateData.speakers.length > 0) {
          console.log('🔄 Creating speakers for event update:', updateData.speakers.length);

          // Create speakers individually to handle errors gracefully
          const createdSpeakers = [];
          for (let i = 0; i < updateData.speakers.length; i++) {
            const speaker = updateData.speakers[i];
            console.log(`🔄 Processing speaker ${i}:`, speaker);

            const speakerData: any = {
              eventId: event._id,
              name: speaker.name,
              photo: speaker.photo,
              title: speaker.title,
              bio: speaker.bio,
              status: 'ACCEPTED'
            };

            // If speaker has an ID (existing user) or is not marked as manual, use it
            if (speaker.id || speaker.speakerId) {
              speakerData.speakerId = speaker.id || speaker.speakerId;
              console.log(`🔄 Speaker ${i} has speakerId:`, speakerData.speakerId);
            } else {
              console.log(`🔄 Speaker ${i} is manual (no speakerId)`);
            }

            console.log(`🔄 Speaker document ${i}:`, speakerData);

            try {
              const created = await this.eventSpeakerModel.create(speakerData);
              createdSpeakers.push(created);
              console.log(`✅ Speaker ${i} created successfully:`, created._id);
            } catch (speakerError) {
              console.error(`❌ Failed to create speaker ${i}:`, speakerError.message);
              console.error(`❌ Speaker data that failed:`, speakerData);

              // Provide specific error messages based on error type
              if (speakerError.name === 'ValidationError') {
                const validationErrors = speakerError.errors as any;
                console.error(`❌ Validation errors:`, Object.values(validationErrors).map((e: any) => e.message));
              } else if (speakerError.code === 11000) {
                console.error(`❌ Duplicate key error - speaker already exists`);
              } else {
                console.error(`❌ Unexpected error:`, speakerError);
              }

              // Don't fail the entire event update if one speaker fails
              // Continue creating other speakers
            }
          }

          console.log('✅ All speakers processed for update. Created:', createdSpeakers.length);
          if (createdSpeakers.length < updateData.speakers.length) {
            console.warn(`⚠️  Warning: Only ${createdSpeakers.length}/${updateData.speakers.length} speakers were created successfully`);
          }
        } else {
          console.log('🔄 No speakers to create (empty array)');
        }
      } else {
        console.log('🔄 No speakers in updateData');
      }
  
      return updated;
      } catch (error) {
        console.error('❌ Error updating event:', error);
        throw error;
      }
  }

  async deleteEvent(eventId: string, organizerId: string) {
    const mongoOrganizerId = this.ensureObjectId(organizerId, 'organizerId');
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [mongoOrganizerId] }
    }).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Clean up related data
    await Promise.all([
      this.eventSponsorModel.deleteMany({ eventId }).exec(),
      this.eventSpeakerModel.deleteMany({ eventId }).exec(),
      this.registrationModel.deleteMany({ eventId }).exec(),
      this.speakerRequestModel.deleteMany({ eventId }).exec(),
      this.feedbackModel.deleteMany({ eventId }).exec(),
    ]);

    await this.eventModel.findByIdAndDelete(eventId).exec();
    return { message: 'Event deleted successfully' };
  }

  async createEventPost(eventId: string, organizerId: string, data: { content?: string; imageUrl: string; pinned?: boolean; visibility?: 'public' | 'organizers' | 'attendees' }) {
    const event = await this.findEventById(eventId, organizerId);
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    return this.eventPostModel.create({
      eventId: event._id,
      authorId: this.ensureObjectId(organizerId, 'organizerId'),
      content: data.content || '',
      imageUrl: data.imageUrl,
      pinned: !!data.pinned,
      visibility: data.visibility || 'public',
    });
  }

  async updateEventPost(eventId: string, postId: string, organizerId: string, data: { content?: string; imageUrl?: string; pinned?: boolean; visibility?: 'public' | 'organizers' | 'attendees' }) {
    const event = await this.findEventById(eventId, organizerId);
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    const updated = await this.eventPostModel.findOneAndUpdate(
      { _id: postId, eventId: event._id, authorId: this.ensureObjectId(organizerId, 'organizerId') },
      { $set: { ...data } },
      { new: true }
    ).exec();
    if (!updated) {
      throw new NotFoundException('Post not found');
    }
    return updated;
  }

  async deleteEventPost(eventId: string, postId: string, organizerId: string) {
    const event = await this.findEventById(eventId, organizerId);
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    const res = await this.eventPostModel.deleteOne({ _id: postId, eventId: event._id, authorId: this.ensureObjectId(organizerId, 'organizerId') }).exec();
    if (res.deletedCount === 0) {
      throw new NotFoundException('Post not found');
    }
    return { ok: true };
  }

  async pinEventPost(eventId: string, postId: string, organizerId: string, pinned: boolean) {
    const event = await this.findEventById(eventId, organizerId);
    if (!event) {
      throw new NotFoundException('Event not found');
    }
    const updated = await this.eventPostModel.findOneAndUpdate(
      { _id: postId, eventId: event._id, authorId: this.ensureObjectId(organizerId, 'organizerId') },
      { $set: { pinned: !!pinned } },
      { new: true }
    ).exec();
    if (!updated) {
      throw new NotFoundException('Post not found');
    }
    return updated;
  }

  async addSpeakerToEvent(eventId: string, organizerId: string, speakerId: string) {
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const exists = await this.eventSpeakerModel.findOne({
      eventId,
      speakerId
    }).exec();
    
    if (exists) {
      throw new ConflictException('Speaker already added to event');
    }

    const speakerUser = await this.userModel.findById(speakerId).exec();
    if (!speakerUser) {
      throw new NotFoundException('Speaker not found');
    }

    return this.eventSpeakerModel.create({
      eventId,
      speakerId,
      status: 'ACCEPTED',
      name: speakerUser.name,
      photo: speakerUser.photo,
      title: speakerUser.title,
      bio: speakerUser.bio,
    });
  }

  async getEventRegistrations(eventId: string, organizerId: string) {
    try {
      console.log('🔍 getEventRegistrations called with:', { eventId, organizerId });

      // First check if the event exists and organizer has access
      const event = await this.findEventById(eventId, organizerId);
      if (!event) {
        console.error('❌ getEventRegistrations - Event not found or access denied');
        throw new NotFoundException('Event not found or access denied');
      }

      console.log('✅ getEventRegistrations - Found event:', event._id, event.title);

      // Use the event's actual MongoDB ObjectId for queries
      const eventObjectId = event._id;

      console.log('🔍 getEventRegistrations - Fetching registrations...');

      // Get registrations first - this should work safe
      let registrations = [];
      try {
        registrations = await this.registrationModel.find({ eventId: eventObjectId })
          .populate('userId', 'name email photo organization title')
          .sort({ createdAt: -1 })
          .exec();
        console.log('✅ getEventRegistrations - Found registrations:', registrations.length);
      } catch (regError) {
        console.error('❌ getEventRegistrations - Error fetching registrations:', regError);
        // Don't fail if registrations fail, continue with empty array
        registrations = [];
      }

      // Get enrollment submissions
      let enrollmentSubmissions = [];
      try {
        enrollmentSubmissions = await this.enrollmentSubmissionModel.find({ eventId: eventObjectId })
          .populate('userId', 'name email photo organization title')
          .sort({ createdAt: -1 })
          .exec();
        console.log('✅ getEventRegistrations - Found enrollment submissions:', enrollmentSubmissions.length);
      } catch (enrollError) {
        console.error('❌ getEventRegistrations - Error fetching enrollment submissions:', enrollError);
        // Don't fail if enrollment submissions fail, continue with empty array
        enrollmentSubmissions = [];
      }

      const result = {
        registrations,
        enrollmentSubmissions,
        totalRegistrations: registrations.length,
        totalSubmissions: enrollmentSubmissions.length
      };

      console.log('✅ getEventRegistrations - Success! Result:', {
        totalRegistrations: result.totalRegistrations,
        totalSubmissions: result.totalSubmissions
      });

      return result;

    } catch (error) {
      console.error('❌ getEventRegistrations - General error:', error);
      console.error('❌ getEventRegistrations - Error details:', {
        message: error.message,
        stack: error.stack,
        name: error.name
      });

      // Re-throw known errors
      if (error instanceof NotFoundException || error instanceof BadRequestException) {
        throw error;
      }

      // Wrap unknown errors
      throw new BadRequestException(`Failed to fetch registrations: ${error.message}`);
    }
  }

  async updateRegistrationStatus(eventId: string, userId: string, status: string, organizerId: string) {
    // Verify organizer has access to this event
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const eventObjectId = this.ensureObjectId(eventId, 'eventId');
    const userObjectId = this.ensureObjectId(userId, 'userId');

    // Update registration status
    const updatedRegistration = await this.registrationModel.findOneAndUpdate(
      { eventId: eventObjectId, userId: userObjectId },
      { status },
      { new: true }
    ).populate('userId', 'name email photo organization title').exec();

    if (!updatedRegistration) {
      throw new NotFoundException('Registration not found');
    }

    return updatedRegistration;
  }

  async updateCheckInStatus(eventId: string, userId: string, checkInData: { checkedIn: boolean; checkedInAt?: string | null }, organizerId: string) {
    // Verify organizer has access to this event
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const eventObjectId = this.ensureObjectId(eventId, 'eventId');
    const userObjectId = this.ensureObjectId(userId, 'userId');

    // Update check-in status
    const updateData: any = { checkedIn: checkInData.checkedIn };
    if (checkInData.checkedInAt !== undefined) {
      updateData.checkedInAt = checkInData.checkedInAt ? new Date(checkInData.checkedInAt) : null;
    }

    const updatedRegistration = await this.registrationModel.findOneAndUpdate(
      { eventId: eventObjectId, userId: userObjectId },
      updateData,
      { new: true }
    ).populate('userId', 'name email photo organization title').exec();

    if (!updatedRegistration) {
      throw new NotFoundException('Registration not found');
    }

    return updatedRegistration;
  }

  async updateEnrollmentSubmissionStatus(eventId: string, userId: string, status: string, organizerId: string) {
    // Verify organizer has access to this event
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const eventObjectId = this.ensureObjectId(eventId, 'eventId');
    const userObjectId = this.ensureObjectId(userId, 'userId');

    // Update enrollment submission status
    const updatedSubmission = await this.enrollmentSubmissionModel.findOneAndUpdate(
      { eventId: eventObjectId, userId: userObjectId },
      { status },
      { new: true }
    ).populate('userId', 'name email photo organization title').exec();

    if (!updatedSubmission) {
      throw new NotFoundException('Enrollment submission not found');
    }

    return updatedSubmission;
  }

  async checkInUser(eventId: string, organizerId: string, userId: string) {
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return this.registrationModel.updateMany(
      { eventId, userId },
      { checkedIn: true, checkedInAt: new Date() }
    ).exec();
  }

  async bulkCheckIn(eventId: string, organizerId: string, userIds: string[]) {
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return this.registrationModel.updateMany(
      { eventId, userId: { $in: userIds } },
      { checkedIn: true, checkedInAt: new Date() }
    ).exec();
  }

  async getOrganizerProfile(organizerId: string) {
    return this.userModel.findById(organizerId, {
      _id: 1,
      name: 1,
      email: 1,
      bio: 1,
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
  }

  async updateOrganizerProfile(organizerId: string, updateData: any) {
    return this.userModel.findByIdAndUpdate(
      organizerId,
      updateData,
      { new: true, select: '_id name email bio title photo logoUrl bannerUrl achievements facebookLink instagramLink websiteLink location mobilePhone' }
    ).exec();
  }

  async updateOrganizerPhoto(organizerId: string, photoUrl: string) {
    return this.userModel.findByIdAndUpdate(
      organizerId,
      { photo: photoUrl },
      { new: true, select: '_id photo' }
    ).exec();
  }

  // Dashboard Analytics Methods
  async getDashboardStats(organizerId: string) {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0);

    // Get all events for this organizer
    const allEvents = await this.eventModel.find({
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();

    const eventIds = allEvents.map(e => e._id);

    // Get current month events
    const thisMonthEvents = allEvents.filter(event => 
      new Date(event.date) >= startOfMonth
    );

    // Get last month events
    const lastMonthEvents = allEvents.filter(event => {
      const eventDate = new Date(event.date);
      return eventDate >= startOfLastMonth && eventDate <= endOfLastMonth;
    });

    // Get total registrations
    const totalRegistrations = await this.registrationModel.countDocuments({
      eventId: { $in: eventIds }
    }).exec();

    // Get last month registrations
    const lastMonthRegistrations = await this.registrationModel.countDocuments({
      eventId: { $in: eventIds },
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth }
    }).exec();

    // Get speaker requests
    const speakerRequests = await this.speakerRequestModel.countDocuments({
        eventId: { $in: eventIds }
    }).exec();

    // Get last month speaker requests
    const lastMonthSpeakerRequests = await this.speakerRequestModel.countDocuments({
      eventId: { $in: eventIds },
      createdAt: { $gte: startOfLastMonth, $lte: endOfLastMonth }
    }).exec();

    // Calculate percentage changes
    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    return {
      totalEvents: allEvents.length,
      totalEventsChange: calculateChange(allEvents.length, lastMonthEvents.length),
      speakerRequests,
      speakerRequestsChange: calculateChange(speakerRequests, lastMonthSpeakerRequests),
      thisMonthEvents: thisMonthEvents.length,
      thisMonthEventsChange: calculateChange(thisMonthEvents.length, lastMonthEvents.length),
      totalRegistrations,
      totalRegistrationsChange: calculateChange(totalRegistrations, lastMonthRegistrations),
    };
  }

  async getRecentEvents(organizerId: string, limit: number = 5) {
    const events = await this.eventModel.find({
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    })
    .sort({ createdAt: -1 })
    .limit(limit)
    .exec();

    // Get registration counts for each event
    const eventsWithCounts = await Promise.all(
      events.map(async (event) => {
        const registrationsCount = await this.registrationModel.countDocuments({
          eventId: event._id
        }).exec();

        return {
          _id: event._id.toString(),
          title: event.title,
          date: event.date.toISOString(),
          status: event.status,
          location: event.location,
          registrationsCount,
          createdAt: (event as any).createdAt?.toISOString() || new Date().toISOString(),
        };
      })
    );

    return eventsWithCounts;
  }

  async getOrganizerDashboard(organizerId: string): Promise<{ stats: any; recentEvents: any[] }> {
    const [stats, recentEvents] = await Promise.all([
      this.getDashboardStats(organizerId),
      this.getRecentEvents(organizerId, 5)
    ]);

    return {
      stats,
      recentEvents
    };
  }

  // Comprehensive Analytics Methods
  async getAnalyticsOverview(organizerId: string, filters?: any) {
    const [kpis, eventStatusDistribution, monthlyTrends] = await Promise.all([
      this.getAnalyticsKPIs(organizerId, filters),
      this.getEventStatusDistribution(organizerId, filters),
      this.getMonthlyRegistrationTrends(organizerId, filters)
    ]);

    return {
      kpis,
      eventStatusDistribution,
      monthlyRegistrationTrends: monthlyTrends
    };
  }

  async getAnalyticsKPIs(organizerId: string, filters?: any) {
    const now = new Date();
    const timeRange = filters?.timeRange || 'all';
    
    // Calculate date range based on filter
    let startDate: Date;
    switch (timeRange) {
      case '7d':
        startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case '30d':
        startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
      case '90d':
        startDate = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
        break;
      case '1y':
        startDate = new Date(now.getTime() - 365 * 24 * 60 * 60 * 1000);
        break;
      default:
        startDate = new Date(0); // All time
    }

    // Build event filter
    const eventFilter: any = { organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] } };
    if (filters?.category) eventFilter.category = filters.category;
    if (filters?.eventType) eventFilter.type = filters.eventType;
    if (timeRange !== 'all') eventFilter.createdAt = { $gte: startDate };

    // Get events for current period
    const currentEvents = await this.eventModel.find(eventFilter).exec();
    const eventIds = currentEvents.map(e => e._id);

    // Get previous period for comparison
    const previousStartDate = new Date(startDate.getTime() - (now.getTime() - startDate.getTime()));
    const previousEventFilter = { ...eventFilter };
    if (timeRange !== 'all') {
      previousEventFilter.createdAt = { $gte: previousStartDate, $lt: startDate };
    } else {
      // For all time, compare with last year
      const lastYear = new Date(now.getFullYear() - 1, 0, 1);
      const thisYear = new Date(now.getFullYear(), 0, 1);
      previousEventFilter.createdAt = { $gte: lastYear, $lt: thisYear };
    }

    const previousEvents = await this.eventModel.find(previousEventFilter).exec();
    const previousEventIds = previousEvents.map(e => e._id);

    // Get registrations and check-ins
    const [currentRegistrations, previousRegistrations, currentCheckIns, previousCheckIns] = await Promise.all([
      this.registrationModel.find({ eventId: { $in: eventIds } }).exec(),
      this.registrationModel.find({ eventId: { $in: previousEventIds } }).exec(),
      this.registrationModel.find({ eventId: { $in: eventIds }, checkedIn: true }).exec(),
      this.registrationModel.find({ eventId: { $in: previousEventIds }, checkedIn: true }).exec()
    ]);

    // Get feedback ratings
    const [currentFeedback, previousFeedback] = await Promise.all([
      this.feedbackModel.find({ eventId: { $in: eventIds } }).exec(),
      this.feedbackModel.find({ eventId: { $in: previousEventIds } }).exec()
    ]);

    // Calculate metrics
    const totalEvents = currentEvents.length;
    const totalAttendees = currentRegistrations.length;
    const averageRating = currentFeedback.length > 0 
      ? currentFeedback.reduce((sum, f) => sum + f.rating, 0) / currentFeedback.length 
      : 0;
    const checkInRate = totalAttendees > 0 ? (currentCheckIns.length / totalAttendees) * 100 : 0;

    // Calculate previous period metrics
    const previousTotalEvents = previousEvents.length;
    const previousTotalAttendees = previousRegistrations.length;
    const previousAverageRating = previousFeedback.length > 0 
      ? previousFeedback.reduce((sum, f) => sum + f.rating, 0) / previousFeedback.length 
      : 0;
    const previousCheckInRate = previousTotalAttendees > 0 ? (previousCheckIns.length / previousTotalAttendees) * 100 : 0;

    // Calculate percentage changes
    const calculateChange = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return Math.round(((current - previous) / previous) * 100);
    };

    return {
      totalEvents,
      totalEventsChange: calculateChange(totalEvents, previousTotalEvents),
      totalAttendees,
      totalAttendeesChange: calculateChange(totalAttendees, previousTotalAttendees),
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
      averageRatingChange: calculateChange(averageRating, previousAverageRating),
      checkInRate: Math.round(checkInRate * 10) / 10, // Round to 1 decimal
      checkInRateChange: calculateChange(checkInRate, previousCheckInRate)
    };
  }

  async getEventStatusDistribution(organizerId: string, filters?: any) {
    const eventFilter: any = { organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] } };
    if (filters?.category) eventFilter.category = filters.category;
    if (filters?.eventType) eventFilter.type = filters.eventType;

    const events = await this.eventModel.find(eventFilter).exec();
    const totalEvents = events.length;

    if (totalEvents === 0) {
      return [
        { status: 'COMPLETED', count: 0, percentage: 0 },
        { status: 'ONGOING', count: 0, percentage: 0 },
        { status: 'UPCOMING', count: 0, percentage: 0 },
        { status: 'CANCELLED', count: 0, percentage: 0 }
      ];
    }

    const now = new Date();
    const statusCounts = events.reduce((acc, event) => {
      const eventDate = new Date(event.date);
      let status = 'UPCOMING';
      
      if (event.status === 'CANCELLED') {
        status = 'CANCELLED';
      } else if (eventDate < now) {
        status = 'COMPLETED';
      } else if (eventDate.toDateString() === now.toDateString()) {
        status = 'ONGOING';
      }
      
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count,
      percentage: Math.round((count / totalEvents) * 100)
    }));
  }

  async getMonthlyRegistrationTrends(organizerId: string, filters?: any) {
    const eventFilter: any = { organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] } };
    if (filters?.category) eventFilter.category = filters.category;
    if (filters?.eventType) eventFilter.type = filters.eventType;

    const events = await this.eventModel.find(eventFilter).exec();
    const eventIds = events.map(e => e._id);

    // Get registrations for all events
    const registrations = await this.registrationModel.find({ eventId: { $in: eventIds } }).exec();

    // Group by month
    const monthlyData: Record<string, { registrations: number; attendees: number }> = {};
    
    // Initialize all months
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    months.forEach(month => {
      monthlyData[month] = { registrations: 0, attendees: 0 };
    });

    // Process registrations
    registrations.forEach(reg => {
      const regDate = new Date((reg as any).createdAt);
      const month = months[regDate.getMonth()];
      
      if (monthlyData[month]) {
        monthlyData[month].registrations++;
        if (reg.checkedIn) {
          monthlyData[month].attendees++;
        }
      }
    });

    return months.map(month => ({
      month,
      registrations: monthlyData[month].registrations,
      attendees: monthlyData[month].attendees
    }));
  }


  async getSpeakerRequests(organizerId: string) {
    console.log('🔍 getSpeakerRequests called for organizerId:', organizerId);
    
    const events = await this.eventModel.find({
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();

    console.log('🔍 Found events for organizer:', events.length);
    console.log('🔍 Events:', events.map(e => ({ id: e._id, title: e.title })));

    const eventIds = events.map(e => e._id);
    console.log('🔍 Event IDs:', eventIds);
    console.log('🔍 Event IDs type:', typeof eventIds[0]);
    console.log('🔍 Event IDs as strings:', eventIds.map(id => id.toString()));

    const requests = await this.speakerRequestModel.find({
      eventId: { $in: eventIds }
    })
    .populate('speakerId', 'name email bio title organization photo')
    .populate('eventId', 'title date location')
    .exec();

    console.log('🔍 Found speaker requests:', requests.length);
    console.log('🔍 Requests:', requests.map(r => ({ 
      id: r._id, 
      eventId: r.eventId, 
      speakerId: r.speakerId, 
      status: r.status 
    })));

    // Get speaker profiles for photo data - use the EXACT same approach as getAllSpeakers
    const speakerIds = requests.map(r => r.speakerId._id).filter(id => id);
    console.log('🔍 Speaker IDs for requests:', speakerIds);
    
    // Try different approaches to find profiles (same as getAllSpeakers)
    let profiles = await this.speakerProfileModel.find({ 
      userId: { $in: speakerIds } 
    }).exec();
    
    // If no profiles found, try with string IDs
    if (profiles.length === 0) {
      console.log('🔍 No profiles found with ObjectId query, trying string query...');
      const stringIds = speakerIds.map(id => id.toString());
      profiles = await this.speakerProfileModel.find({ 
        userId: { $in: stringIds } 
      }).exec();
    }
    
    // If still no profiles, try finding all profiles and filter manually
    if (profiles.length === 0) {
      console.log('🔍 No profiles found with string query, trying manual filter...');
      const allProfiles = await this.speakerProfileModel.find({}).exec();
      console.log('🔍 All profiles in database:', allProfiles.length);
      profiles = allProfiles.filter(profile => 
        speakerIds.some(speakerId => speakerId.toString() === profile.userId.toString())
      );
      console.log('🔍 Filtered profiles:', profiles.length);
    }
    
    console.log('🔍 Found profiles for requests:', profiles.length);
    console.log('🔍 Profiles for requests:', profiles.map(p => ({ 
      userId: p.userId, 
      name: p.name, 
      photo: p.photo 
    })));
    
    // Create a map of userId to profile (same as getAllSpeakers)
    const profileMap = new Map();
    profiles.forEach(profile => {
      console.log('🔍 Mapping request profile:', {
        userId: profile.userId,
        userIdString: profile.userId.toString(),
        name: profile.name,
        photo: profile.photo
      });
      profileMap.set(profile.userId.toString(), profile);
    });

    // Enhance requests with profile data (same logic as getAllSpeakers)
    const enhancedRequests = requests.map(request => {
      const speakerIdStr = request.speakerId._id.toString();
      const profile = profileMap.get(speakerIdStr);
      
      console.log('🔍 Processing request speaker:', {
        speakerId: speakerIdStr,
        speakerName: (request.speakerId as any).name,
        profileFound: !!profile,
        profilePhoto: profile?.photo
      });
      
      const originalSpeakerData = (request.speakerId as any).toObject();
      const enhancedSpeaker = {
        ...originalSpeakerData,
        photo: profile?.photo || originalSpeakerData.photo || null
      };
      
      console.log('🔍 Enhanced speaker data:', {
        name: enhancedSpeaker.name,
        photo: enhancedSpeaker.photo,
        hasPhoto: !!enhancedSpeaker.photo
      });
      
      return {
        ...request.toObject(),
        speaker: enhancedSpeaker,
        event: request.eventId
      };
    });

    console.log('🔍 Enhanced requests:', enhancedRequests.map(r => ({ 
      id: r._id, 
      speaker: r.speaker, 
      event: r.event, 
      status: r.status 
    })));

    return enhancedRequests;
  }

  async requestSpeaker(eventId: string, organizerId: string, speakerId: string, panelTitle?: string) {
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const speaker = await this.userModel.findById(speakerId).exec();
    if (!speaker) {
      throw new NotFoundException('Speaker not found');
    }

    const existingRequest = await this.speakerRequestModel.findOne({
      eventId,
      speakerId
    })
    .populate('speakerId', 'name email')
    .populate('eventId', 'title')
    .exec();
    
    if (existingRequest) {
      const speakerName = (existingRequest.speakerId as any)?.name || 'Unknown Speaker';
      const eventTitle = (existingRequest.eventId as any)?.title || 'Unknown Event';
      const status = existingRequest.status;
      
      throw new ConflictException(
        `A speaker request already exists for ${speakerName} in "${eventTitle}" (Status: ${status}). ` +
        `Please wait for the speaker to respond or check the existing request.`
      );
    }

    return this.speakerRequestModel.create({
      eventId: new Types.ObjectId(eventId),
      speakerId: new Types.ObjectId(speakerId),
      panelTitle,
      status: 'pending',
    });
  }

  async requestSpeakerDetailed(eventId: string, organizerId: string, requestData: {
    speakerId: string;
    topic: string;
    workshopDescription?: string;
    message?: string;
    proposedDate?: string;
    panelTitle?: string;
    expectedAudience?: number;
  }) {
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const speaker = await this.userModel.findById(requestData.speakerId).exec();
    if (!speaker) {
      throw new NotFoundException('Speaker not found');
    }

    const existingRequest = await this.speakerRequestModel.findOne({
      eventId,
      speakerId: requestData.speakerId
    })
    .populate('speakerId', 'name email')
    .populate('eventId', 'title')
    .exec();
    
    if (existingRequest) {
      const speakerName = (existingRequest.speakerId as any)?.name || 'Unknown Speaker';
      const eventTitle = (existingRequest.eventId as any)?.title || 'Unknown Event';
      const status = existingRequest.status;
      
      throw new ConflictException(
        `A speaker request already exists for ${speakerName} in "${eventTitle}" (Status: ${status}). ` +
        `Please wait for the speaker to respond or check the existing request.`
      );
    }

    console.log('🔍 Creating speaker request with data:', {
      eventId,
      speakerId: requestData.speakerId,
      topic: requestData.topic,
      workshopDescription: requestData.workshopDescription,
      message: requestData.message,
      proposedDate: requestData.proposedDate,
      panelTitle: requestData.panelTitle,
      expectedAudience: requestData.expectedAudience
    });

    const speakerRequest = await this.speakerRequestModel.create({
      eventId: new Types.ObjectId(eventId),
      speakerId: new Types.ObjectId(requestData.speakerId),
      topic: requestData.topic,
      workshopDescription: requestData.workshopDescription || '',
      message: requestData.message || '',
      proposedDate: requestData.proposedDate ? new Date(requestData.proposedDate) : undefined,
      panelTitle: requestData.panelTitle || '',
      expectedAudience: requestData.expectedAudience,
      status: 'pending',
    });

    console.log('🔍 Speaker request created successfully:', speakerRequest._id);

    // Populate the response with speaker and event details
    const populatedRequest = await this.speakerRequestModel.findById(speakerRequest._id)
      .populate('speakerId', 'name email bio title organization photo')
      .populate('eventId', 'title date location')
      .exec();

    console.log('🔍 Populated request:', populatedRequest);
    return populatedRequest;
  }

  async getSpeakerRequestsForEvent(eventId: string, organizerId: string) {
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return this.speakerRequestModel.find({ eventId })
      .populate('speakerId', 'name email bio title organization photo')
      .exec();
  }

  // Enhanced Speaker Management Functions
  async getAllSpeakers() {
    try {
      console.log('🔍 getAllSpeakers called');
      
      // Get speakers
      const speakers = await this.userModel.find({ role: 'SPEAKER' })
        .select('name email bio title organization photo location rating expertise isPremium')
        .exec();
      
      console.log('🔍 Found speakers:', speakers.length);
      console.log('🔍 Speakers data:', speakers);
      
      // Get speaker profiles
      const speakerIds = speakers.map(speaker => speaker._id);
      console.log('🔍 Looking for profiles with speaker IDs:', speakerIds);
      
      // Try different approaches to find profiles
      let profiles = await this.speakerProfileModel.find({ 
        userId: { $in: speakerIds } 
      }).exec();
      
      // If no profiles found, try with string IDs
      if (profiles.length === 0) {
        console.log('🔍 No profiles found with ObjectId query, trying string query...');
        const stringIds = speakerIds.map(id => id.toString());
        profiles = await this.speakerProfileModel.find({ 
          userId: { $in: stringIds } 
        }).exec();
      }
      
      // If still no profiles, try finding all profiles and filter manually
      if (profiles.length === 0) {
        console.log('🔍 No profiles found with string query, trying manual filter...');
        const allProfiles = await this.speakerProfileModel.find({}).exec();
        console.log('🔍 All profiles in database:', allProfiles.length);
        profiles = allProfiles.filter(profile => 
          speakerIds.some(speakerId => speakerId.toString() === profile.userId.toString())
        );
        console.log('🔍 Filtered profiles:', profiles.length);
      }
      
      console.log('🔍 Found profiles:', profiles.length);
      console.log('🔍 Profiles data:', profiles);
      
      // Debug: Check each profile's userId
      profiles.forEach((profile, index) => {
        console.log(`🔍 Profile ${index}:`, {
          _id: profile._id,
          userId: profile.userId,
          userIdString: profile.userId.toString(),
          name: profile.name,
          photo: profile.photo
        });
      });
      
      // Create a map of userId to profile
      const profileMap = new Map();
      profiles.forEach(profile => {
        console.log('🔍 Mapping profile:', {
          userId: profile.userId,
          userIdString: profile.userId.toString(),
          photo: profile.photo
        });
        profileMap.set(profile.userId.toString(), profile);
      });
      
      // Also create a map with ObjectId comparison
      const profileMapByObjectId = new Map();
      profiles.forEach(profile => {
        profileMapByObjectId.set(profile.userId.toString(), profile);
      });
      
      console.log('🔍 Profile map size:', profileMap.size);
      console.log('🔍 Profile map keys:', Array.from(profileMap.keys()));
      
      // Debug: Check speaker IDs
      console.log('🔍 Speaker IDs:', speakers.map(s => s._id.toString()));
      
      // Debug: Check if any speaker ID matches any profile userId
      speakers.forEach(speaker => {
        const speakerIdStr = speaker._id.toString();
        const profile = profileMap.get(speakerIdStr);
        console.log(`🔍 Speaker ${speaker.name} (${speakerIdStr}):`, {
          hasProfile: !!profile,
          profilePhoto: profile?.photo
        });
      });
      
      // Also create a map with ObjectId keys for comparison
      const profileMapById = new Map();
      profiles.forEach(profile => {
        profileMapById.set(profile.userId.toString(), profile);
      });
      
      speakers.forEach((speaker, index) => {
        const profile = profileMap.get(speaker._id.toString());
        console.log(`🔍 Speaker ${index}:`, {
          _id: speaker._id,
          name: speaker.name,
          photo: speaker.photo,
          email: speaker.email,
          profile: profile
        });
      });
      
      // Return simple data first to test
      if (speakers.length === 0) {
        console.log('🔍 No speakers found, returning empty array');
        return [];
      }

      // Get speaker event counts
      const speakersWithCounts = await Promise.all(
        speakers.map(async (speaker) => {
          const eventCount = await this.eventSpeakerModel.countDocuments({ 
            speakerId: speaker._id 
          }).exec();
          
          // Use profile data if available, fallback to user data
          let profile = profileMap.get(speaker._id.toString());
          
          // If not found with string comparison, try ObjectId comparison
          if (!profile) {
            profile = profiles.find(p => p.userId.toString() === speaker._id.toString());
          }
          
          console.log(`🔍 Processing speaker ${speaker._id}:`, {
            speakerId: speaker._id.toString(),
            profileFound: !!profile,
            profilePhoto: profile?.photo,
            userPhoto: speaker.photo,
            profileUserId: profile?.userId?.toString()
          });
          
          return {
            _id: speaker._id.toString(),
            name: profile?.name || speaker.name,
            email: speaker.email,
            bio: profile?.bio || speaker.bio,
            title: profile?.title || speaker.title,
            organization: profile?.organization || speaker.organization,
            photo: profile?.photo || speaker.photo,
            location: profile?.location || (speaker as any).location,
            rating: (speaker as any).rating || 4.5,
            isPremium: (speaker as any).isPremium || false,
            expertise: profile?.expertise || (speaker as any).expertise || [],
            _count: {
              speakerEvents: eventCount
            }
          };
        })
      );

      console.log('🔍 Final result:', speakersWithCounts);
      return speakersWithCounts;
    } catch (error) {
      console.error('🔍 Error in getAllSpeakers:', error);
      throw error;
    }
  }

  async getSpeakerById(speakerId: string) {
    const speaker = await this.userModel.findById(speakerId)
      .select('name email bio title organization photo location rating expertise isPremium')
      .exec();

    if (!speaker) {
      throw new NotFoundException('Speaker not found');
    }

    const eventCount = await this.eventSpeakerModel.countDocuments({ 
      speakerId: speaker._id 
    }).exec();

    return {
      _id: speaker._id.toString(),
      name: speaker.name,
      email: speaker.email,
      bio: speaker.bio,
      title: speaker.title,
      organization: speaker.organization,
      photo: speaker.photo,
      location: (speaker as any).location,
      rating: (speaker as any).rating || 4.5,
      isPremium: (speaker as any).isPremium || false,
      expertise: (speaker as any).expertise || [],
      _count: {
        speakerEvents: eventCount
      }
    };
  }

  // Note: Accept/Reject functionality is handled by the speaker, not the organizer
  // Organizers can only view the status of their requests

  async removeSpeakerFromEvent(eventId: string, speakerId: string, organizerId: string) {
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    // Remove speaker from event
    await this.eventSpeakerModel.deleteOne({
      eventId,
      speakerId
    }).exec();

    return { message: 'Speaker removed from event successfully' };
  }

  async getEventSpeakers(eventId: string, organizerId: string) {
    const event = await this.eventModel.findOne({
      _id: eventId,
      organizerIds: { $in: [this.ensureObjectId(organizerId, 'organizerId')] }
    }).exec();

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const speakers = await this.eventSpeakerModel.find({ eventId })
      .populate('speakerId', 'name email bio title organization photo')
      .exec();

    return speakers;
  }


  /**
   * Updates speakers for a specific event
   * @param eventId - The event ID
   * @param organizerId - The organizer ID (for authorization)
   * @param speakers - Array of speaker objects
   * @returns Promise with update result
   */
  async updateEventSpeakers(eventId: string, organizerId: string, speakers: any[]) {
    console.log('🔄 updateEventSpeakers called:', { eventId, organizerId, speakersCount: speakers?.length });

    try {
      // Validate input parameters
      if (!eventId || !organizerId) {
        throw new BadRequestException('Event ID and Organizer ID are required');
      }

      // Find and validate event ownership
      const event = await this.findEventById(eventId, organizerId);
      if (!event) {
        console.error('❌ updateEventSpeakers - Event not found or access denied:', { eventId, organizerId });
        throw new NotFoundException('Event not found or access denied');
      }

      console.log('✅ updateEventSpeakers - found event:', event._id);

      // Remove all existing speakers for this event
      console.log('🔄 updateEventSpeakers - removing existing speakers for eventId:', event._id);
      const deleteResult = await this.eventSpeakerModel.deleteMany({ eventId: event._id }).exec();
      console.log('✅ updateEventSpeakers - removed existing speakers:', deleteResult.deletedCount);

      // If no speakers provided, return early
      if (!speakers || speakers.length === 0) {
        console.log('🔄 updateEventSpeakers - no speakers to create');
        return { message: 'Speakers cleared successfully', count: 0 };
      }

      console.log('🔄 updateEventSpeakers - creating new speakers:', speakers.length);

      // Validate and prepare speaker documents
      const speakerDocuments = this.validateAndPrepareSpeakers(speakers, new Types.ObjectId((event._id as any).toString()));

      // Create speakers individually to handle errors gracefully
      const createdSpeakers = [];
      for (let i = 0; i < speakerDocuments.length; i++) {
        const speakerDoc = speakerDocuments[i];
        console.log(`🔄 updateEventSpeakers - creating speaker ${i + 1}/${speakerDocuments.length}:`, speakerDoc.name);

        try {
          const created = await this.eventSpeakerModel.create(speakerDoc);
          createdSpeakers.push(created);
          console.log(`✅ updateEventSpeakers - speaker ${i + 1} created successfully:`, created._id);
        } catch (singleError) {
          console.error(`❌ updateEventSpeakers - Failed to create speaker ${i + 1}:`, singleError.message);
          console.error(`❌ updateEventSpeakers - Speaker data:`, speakerDoc);

          // Provide specific error messages based on error type
          if (singleError.name === 'ValidationError') {
            const validationErrors = singleError.errors as any;
            throw new BadRequestException(`Speaker ${i + 1} validation failed: ${Object.values(validationErrors).map((e: any) => e.message).join(', ')}`);
          } else if (singleError.code === 11000) {
            throw new ConflictException(`Speaker ${i + 1} already exists: ${speakerDoc.name}`);
          } else {
            throw new BadRequestException(`Failed to create speaker ${i + 1}: ${singleError.message}`);
          }
        }
      }

      console.log('✅ updateEventSpeakers - all speakers created successfully:', createdSpeakers.length);
      return {
        message: 'Speakers updated successfully',
        count: createdSpeakers.length,
        speakers: createdSpeakers.map(s => ({ _id: s._id, name: s.name }))
      };

    } catch (error) {
      console.error('❌ updateEventSpeakers - General error:', error.message);
      console.error('❌ updateEventSpeakers - Error stack:', error.stack);

      // Re-throw known errors, wrap unknown ones
      if (error instanceof BadRequestException || error instanceof NotFoundException || error instanceof ConflictException) {
        throw error;
      }

      throw new BadRequestException(`Failed to update speakers: ${error.message}`);
    }
  }

  /**
   * Validates and prepares speaker documents for creation
   * @param speakers - Raw speaker data from frontend
   * @param eventId - The event ObjectId
   * @returns Array of validated speaker documents
   */
  private validateAndPrepareSpeakers(speakers: any[], eventId: Types.ObjectId): any[] {
    if (!Array.isArray(speakers)) {
      throw new BadRequestException('Speakers must be an array');
    }

    return speakers.map((speaker: any, index: number) => {
      // Validate required fields
      if (!speaker.name || typeof speaker.name !== 'string' || speaker.name.trim() === '') {
        throw new BadRequestException(`Speaker ${index + 1}: name is required and must be a non-empty string`);
      }

      const speakerData: any = {
        eventId,
        name: speaker.name.trim(),
        photo: speaker.photo || '',
        title: speaker.title || '',
        bio: speaker.bio || '',
        status: 'ACCEPTED'
      };

      // Handle speakerId for registered speakers
      if (speaker.speakerId) {
        try {
          speakerData.speakerId = this.ensureObjectId(speaker.speakerId, `speaker ${index + 1} speakerId`);
          console.log(`🔄 validateAndPrepareSpeakers - speaker ${index + 1} is registered user:`, speakerData.speakerId);
        } catch (idError) {
          throw new BadRequestException(`Speaker ${index + 1}: invalid speakerId format`);
        }
      } else {
        console.log(`🔄 validateAndPrepareSpeakers - speaker ${index + 1} is manual:`, speakerData.name);
        // speakerId remains undefined for manual speakers
      }

      return speakerData;
    });
  }

  // Debug method to check database
  async debugUsers() {
    console.log('🔍 Debug: Checking all users in database');
    const allUsers = await this.userModel.find({}).select('name email role').exec();
    console.log('🔍 Debug: Found users:', allUsers.length);
    
    const result = {
      totalUsers: allUsers.length,
      users: allUsers.map(user => ({
        name: user.name,
        email: user.email,
        role: user.role
      })),
      speakers: allUsers.filter(user => user.role === 'SPEAKER').length,
      organizers: allUsers.filter(user => user.role === 'ORGANIZER').length,
      admins: allUsers.filter(user => user.role === 'ADMIN').length,
      regularUsers: allUsers.filter(user => user.role === 'USER').length
    };
    
    console.log('🔍 Debug: Result:', result);
    return result;
  }
}
