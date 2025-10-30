import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Event, EventDocument } from '../../event/schemas/event.schema';
import { Feedback, FeedbackDocument } from './schemas/feedback.schema';

@Injectable()
export class FeedbackService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(Feedback.name) private feedbackModel: Model<FeedbackDocument>,
  ) {}

  private ensureObjectId(id: string, fieldName: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`Invalid ${fieldName}`);
    }
    return new Types.ObjectId(id);
  }

  async createFeedback(feedbackData: any) {
    return this.feedbackModel.create(feedbackData);
  }

  async getEventFeedback(eventId: string) {
    const eventObjectId = this.ensureObjectId(eventId, 'eventId');
    const event = await this.eventModel.findById(eventObjectId).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return this.feedbackModel.find({ eventId: eventObjectId })
      .populate('userId', 'name email')
      .exec();
  }

  async getFeedbackStats(eventId: string) {
    const eventObjectId = this.ensureObjectId(eventId, 'eventId');
    const event = await this.eventModel.findById(eventObjectId).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const [totalFeedback, avgRating, ratingDistribution] = await Promise.all([
      this.feedbackModel.countDocuments({ eventId: eventObjectId }).exec(),
      this.feedbackModel.aggregate([
        { $match: { eventId: eventObjectId } },
        { $group: { _id: null, avgRating: { $avg: '$rating' } } }
      ]).exec(),
      this.feedbackModel.aggregate([
        { $match: { eventId: eventObjectId } },
        { $group: { _id: '$rating', count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ]).exec(),
    ]);

    return {
      totalFeedback,
      averageRating: avgRating[0]?.avgRating || 0,
      ratingDistribution: ratingDistribution.map(r => ({
        rating: r._id,
        count: r.count
      })),
    };
  }
}