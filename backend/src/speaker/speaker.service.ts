import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { SpeakerProfile, SpeakerProfileDocument } from './schemas/speaker-profile.schema';
import { SpeakerRequest, SpeakerRequestDocument } from './schemas/speaker-request.schema';
import { User, UserDocument } from '../user/schemas/user.schema';
import { Event, EventDocument } from '../event/schemas/event.schema';
import { EventSpeaker, EventSpeakerDocument } from '../event/schemas/event-speaker.schema';
import { CreateSpeakerProfileDto, UpdateSpeakerProfileDto } from './dto/speaker.dto';

@Injectable()
export class SpeakerService {
  constructor(
    @InjectModel(SpeakerProfile.name) private speakerProfileModel: Model<SpeakerProfileDocument>,
    @InjectModel(SpeakerRequest.name) private speakerRequestModel: Model<SpeakerRequestDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(EventSpeaker.name) private eventSpeakerModel: Model<EventSpeakerDocument>,
  ) {}

  async getProfile(userId: string) {
    let profile = await this.speakerProfileModel.findOne({ userId }).exec();
    
    if (!profile) {
      const user = await this.userModel.findById(userId).exec();
      if (!user) throw new NotFoundException('User not found');
      
      profile = await this.speakerProfileModel.create({
        userId,
        name: user.name,
        email: user.email,
        title: user.title,
        organization: user.organization,
        photo: user.photo,
        bio: user.bio,
      });
    }
    
    return profile;
  }

  async updateProfile(userId: string, dto: UpdateSpeakerProfileDto) {
    const profile = await this.speakerProfileModel.findOneAndUpdate(
      { userId },
      dto,
      { new: true, upsert: true }
    ).exec();
    
    return profile;
  }

  async updateBio(userId: string, bio: string) {
    const profile = await this.speakerProfileModel.findOneAndUpdate(
      { userId },
      { bio },
      { new: true, upsert: true }
    ).exec();
    
    return profile;
  }

  async getRequests(userId: string) {
    console.log('🔍 getRequests called with userId:', userId, 'type:', typeof userId);
    
    const requests = await this.speakerRequestModel.find({ 
      speakerId: new Types.ObjectId(userId) 
    })
      .populate('eventId', 'title date location description category type capacity status bannerUrl logoUrl')
      .exec();
    
    console.log('🔍 Query result count:', requests.length);
    
    // Debug: Log what we're getting
    if (requests.length > 0) {
      console.log('🔍 Speaker Request Count:', requests.length);
      console.log('🔍 First Request Event:', requests[0].eventId);
      console.log('🔍 Event Date Type:', typeof (requests[0].eventId as any)?.date);
      console.log('🔍 Event Date Value:', (requests[0].eventId as any)?.date);
      console.log('🔍 Expected Audience:', requests[0].expectedAudience);
      console.log('🔍 Full Request Data:', JSON.stringify(requests[0], null, 2));
    }
    
    return requests;
  }

  async respondToRequest(requestId: string, userId: string, status: 'accepted' | 'rejected') {
    console.log('🔍 respondToRequest called:', { requestId, userId, status });
    
    const request = await this.speakerRequestModel.findById(requestId).exec();
    if (!request) throw new NotFoundException('Request not found');
    
    console.log('🔍 Found request:', { 
      id: request._id, 
      speakerId: request.speakerId, 
      eventId: request.eventId, 
      currentStatus: request.status 
    });
    
    const updated = await this.speakerRequestModel.findByIdAndUpdate(
      requestId,
      { status },
      { new: true }
    ).exec();
    
    console.log('🔍 Updated request:', { 
      id: updated._id, 
      newStatus: updated.status 
    });
    
    if (status === 'accepted') {
      const speakerUser = await this.userModel.findById(userId).exec();
      if (!speakerUser) throw new NotFoundException('Speaker not found');
      
      await this.eventSpeakerModel.findOneAndUpdate(
        { eventId: request.eventId, speakerId: new Types.ObjectId(userId) },
        {
          eventId: request.eventId,
          speakerId: new Types.ObjectId(userId),
          status: 'ACCEPTED',
          name: speakerUser.name,
          photo: speakerUser.photo,
          title: speakerUser.title,
          bio: speakerUser.bio,
        },
        { upsert: true }
      ).exec();
    }
    
    return updated;
  }

  async getSpeakerEvents(userId: string) {
    console.log('🔍 getSpeakerEvents called with userId:', userId, 'type:', typeof userId);
    
    const eventLinks = await this.eventSpeakerModel.find({ speakerId: new Types.ObjectId(userId) })
      .populate('eventId')
      .exec();
    console.log('🔍 Events - Found eventLinks:', eventLinks.length);
    
    const acceptedRequests = await this.speakerRequestModel.find({
      speakerId: new Types.ObjectId(userId),
      status: 'accepted'
    }).populate('eventId').exec();
    console.log('🔍 Events - Found acceptedRequests:', acceptedRequests.length);
    
    return {
      eventLinks: eventLinks.map(link => link.eventId),
      acceptedRequests: acceptedRequests.map(req => req.eventId)
    };
  }

  async acceptRequest(requestId: string, userId: string) {
    return this.respondToRequest(requestId, userId, 'accepted');
  }

  async rejectRequest(requestId: string, userId: string) {
    return this.respondToRequest(requestId, userId, 'rejected');
  }

  // Temporary fix method - remove after fixing data inconsistency
  async fixRequestStatus(requestId: string, status: string) {
    console.log('🔍 fixRequestStatus called:', { requestId, status });
    
    const request = await this.speakerRequestModel.findById(requestId).exec();
    if (!request) throw new NotFoundException('Request not found');
    
    console.log('🔍 Found request:', { 
      id: request._id, 
      currentStatus: request.status 
    });
    
    const updated = await this.speakerRequestModel.findByIdAndUpdate(
      requestId,
      { status },
      { new: true }
    ).exec();
    
    console.log('🔍 Fixed request:', { 
      id: updated._id, 
      newStatus: updated.status 
    });
    
    return updated;
  }

  // Speaker Analytics Methods
  async getSpeakerAnalytics(userId: string) {
    console.log('🔍 getSpeakerAnalytics called with userId:', userId, 'type:', typeof userId);
    
    const now = new Date();
    const startOfQuarter = new Date(now.getFullYear(), Math.floor(now.getMonth() / 3) * 3, 1);
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    // Get all speaker requests
    const allRequests = await this.speakerRequestModel.find({ speakerId: new Types.ObjectId(userId) }).exec();
    console.log('🔍 Analytics - Found requests:', allRequests.length);
    
    // Get accepted requests (these are the events the speaker is participating in)
    const acceptedRequests = allRequests.filter(req => req.status === 'accepted');
    
    // Get pending requests
    const pendingRequests = allRequests.filter(req => req.status === 'pending');
    
    // Get requests from this week
    const requestsThisWeek = allRequests.filter(req => 
      (req as any).createdAt && new Date((req as any).createdAt) >= startOfWeek
    );

    // Get events from this quarter (accepted requests)
    const eventsThisQuarter = acceptedRequests.filter(req => 
      (req as any).createdAt && new Date((req as any).createdAt) >= startOfQuarter
    );

    // Calculate acceptance rate
    const totalRequests = allRequests.length;
    const acceptedCount = acceptedRequests.length;
    const acceptanceRate = totalRequests > 0 ? Math.round((acceptedCount / totalRequests) * 100) : 0;

    // Get total events (accepted requests)
    const totalEvents = acceptedRequests.length;

    // Calculate trends
    const previousQuarterStart = new Date(startOfQuarter.getTime() - (90 * 24 * 60 * 60 * 1000));
    const previousQuarterEnd = startOfQuarter;
    
    const previousQuarterEvents = acceptedRequests.filter(req => 
      (req as any).createdAt && 
      new Date((req as any).createdAt) >= previousQuarterStart && 
      new Date((req as any).createdAt) < previousQuarterEnd
    ).length;

    const eventsGrowth = eventsThisQuarter.length - previousQuarterEvents;

    return {
      totalEvents,
      eventsGrowth,
      pendingRequests: pendingRequests.length,
      requestsThisWeek: requestsThisWeek.length,
      acceptanceRate,
      totalRequests,
      acceptedRequests: acceptedCount
    };
  }

  async getSpeakerDashboardStats(userId: string) {
    const analytics = await this.getSpeakerAnalytics(userId);
    
    return {
      totalEvents: {
        value: analytics.totalEvents,
        trend: analytics.eventsGrowth > 0 ? `+${analytics.eventsGrowth} this quarter` : 
               analytics.eventsGrowth < 0 ? `${analytics.eventsGrowth} this quarter` : 'No change this quarter'
      },
      speakingRequests: {
        value: analytics.pendingRequests,
        trend: analytics.requestsThisWeek > 0 ? `${analytics.requestsThisWeek} new this week` : 'No new requests this week'
      },
      acceptanceRate: {
        value: analytics.acceptanceRate,
        trend: analytics.acceptanceRate >= 80 ? 'Excellent performance' :
               analytics.acceptanceRate >= 60 ? 'Good performance' :
               analytics.acceptanceRate >= 40 ? 'Average performance' : 'Room for improvement'
      }
    };
  }
}