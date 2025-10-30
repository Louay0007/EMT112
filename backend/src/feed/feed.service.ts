import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Event, EventDocument } from '../event/schemas/event.schema';
import { EnrollmentForm, EnrollmentFormDocument } from '../organizer/enrollment/schemas/enrollment-form.schema';

@Injectable()
export class FeedService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(EnrollmentForm.name) private enrollmentFormModel: Model<EnrollmentFormDocument>,
  ) {}

  async getEvents(page: number = 1, limit: number = 10, category?: string, type?: string, search?: string, sortBy?: string) {
    const skip = (page - 1) * limit;
    // Include both PUBLISHED and COMPLETED events
    const filter: any = { status: { $in: ['PUBLISHED', 'COMPLETED'] } };
    
    if (category) filter.category = category;
    if (type) filter.type = type;
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { location: { $regex: search, $options: 'i' } }
      ];
    }


    // First get all events, then sort them properly
    const [allEvents, total] = await Promise.all([
      this.eventModel.find(filter)
        .populate('organizerIds', 'name photo logoUrl avatar organization company')
        .populate('speakerIds', 'name photo')
        .exec(),
      this.eventModel.countDocuments(filter).exec(),
    ]);

    // Sort events: PUBLISHED first, COMPLETED last
    const sortedEvents = allEvents.sort((a, b) => {
      // First sort by status (PUBLISHED before COMPLETED)
      if (a.status !== b.status) {
        if (a.status === 'PUBLISHED' && b.status === 'COMPLETED') return -1;
        if (a.status === 'COMPLETED' && b.status === 'PUBLISHED') return 1;
      }

      // Then sort by the selected criteria within each status group
      if (sortBy === 'newest') {
        return new Date((b as any).createdAt).getTime() - new Date((a as any).createdAt).getTime();
      } else if (sortBy === 'popular') {
        return (b.popularityScore || 0) - (a.popularityScore || 0);
      } else { // default: soonest
        return new Date(a.date).getTime() - new Date(b.date).getTime();
      }
    });

    // Apply pagination to sorted results
    const events = sortedEvents.slice(skip, skip + limit);

    // Attach registrationOpen flag based on existence of EnrollmentForm and event status
    const items = await Promise.all(
      events.map(async (ev) => {
        const hasForm = await this.enrollmentFormModel.exists({ eventId: ev._id, enabled: true });
        const obj = ev.toObject();
        
        // Registration is closed if event is completed or has passed its date
        const isCompleted = ev.status === 'COMPLETED';
        const hasPassedDate = new Date(ev.date) < new Date();
        const registrationOpen = !!hasForm && !isCompleted && !hasPassedDate;
        
        return { 
          ...obj, 
          registrationOpen,
          isCompleted,
          hasPassedDate 
        };
      })
    );

    return {
      items,
      page,
      pageSize: limit,
      total,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getCategoriesAndTypes() {
    const [categoryRows, typeRows] = await Promise.all([
      this.eventModel.distinct('category', { status: 'PUBLISHED' }).exec(),
      this.eventModel.distinct('type', { status: 'PUBLISHED' }).exec(),
    ]);

    const categories = await Promise.all(
      categoryRows.map(async (category) => ({
        value: category,
        label: category,
        count: await this.eventModel.countDocuments({ 
          status: 'PUBLISHED', 
          category 
        }).exec(),
      }))
    );

    const types = await Promise.all(
      typeRows.map(async (type) => ({
        value: type,
        label: type,
        count: await this.eventModel.countDocuments({ 
          status: 'PUBLISHED', 
          type 
        }).exec(),
      }))
    );

    return { categories, types };
  }
}