import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Congress, CongressDocument } from '../schemas/congress.schema';
import { CongressWorkshop, CongressWorkshopDocument } from '../schemas/congress-workshop.schema';
import { WorkshopEnrollment, WorkshopEnrollmentDocument } from '../schemas/workshop-enrollment.schema';
import { User, UserDocument } from '../../user/schemas/user.schema';
import { Event, EventDocument } from '../../event/schemas/event.schema';

@Injectable()
export class WorkshopsService {
  constructor(
    @InjectModel(Congress.name) private congressModel: Model<CongressDocument>,
    @InjectModel(CongressWorkshop.name) private congressWorkshopModel: Model<CongressWorkshopDocument>,
    @InjectModel(WorkshopEnrollment.name) private workshopEnrollmentModel: Model<WorkshopEnrollmentDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
  ) {}

  // Resolve congress either by its ObjectId or by related event identifier (ObjectId/slug/numeric)
  private async resolveCongress(congressIdOrEventIdentifier: string): Promise<CongressDocument | null> {
    // If valid ObjectId, first try Congress by _id
    if (Types.ObjectId.isValid(congressIdOrEventIdentifier)) {
      const byCongressId = await this.congressModel.findById(new Types.ObjectId(congressIdOrEventIdentifier)).exec();
      if (byCongressId) return byCongressId;

      // Also try as Event _id mapping to Congress
      const byEventId = await this.congressModel.findOne({ eventId: new Types.ObjectId(congressIdOrEventIdentifier) }).exec();
      if (byEventId) return byEventId;
    }

    // Try to resolve an Event by flexible identifier
    const searchConditions: any[] = [{ slug: congressIdOrEventIdentifier }];
    const numericId = parseInt(congressIdOrEventIdentifier, 10);
    if (!isNaN(numericId)) {
      searchConditions.push({ id: numericId });
      searchConditions.push({ seriesId: numericId });
    }

    const event = await this.eventModel.findOne({ $or: searchConditions }).exec();
    if (!event) return null;

    // Find congress by eventId
    return this.congressModel.findOne({ eventId: event._id }).exec();
  }

  async updateCongressSettings(eventId: string, settings: { maxWorkshopsPerUser?: number }) {
    const congress = await this.resolveCongress(eventId);
    if (!congress) {
      throw new NotFoundException('Congress not found');
    }

    const updatedCongress = await this.congressModel.findByIdAndUpdate(
      congress._id,
      { maxWorkshopsPerUser: settings.maxWorkshopsPerUser },
      { new: true }
    ).exec();

    return updatedCongress;
  }

  async createWorkshop(congressId: string, workshopData: any) {
    // Ensure we have a congress
    let congress = await this.resolveCongress(congressId);
    if (!congress) {
      // Attempt to create a Congress if an Event can be resolved
      let event: EventDocument | null = null;
      if (Types.ObjectId.isValid(congressId)) {
        event = await this.eventModel.findById(new Types.ObjectId(congressId)).exec();
      }
      if (!event) {
        const searchConditions: any[] = [{ slug: congressId }];
        const numericId = parseInt(congressId, 10);
        if (!isNaN(numericId)) {
          searchConditions.push({ id: numericId });
          searchConditions.push({ seriesId: numericId });
        }
        event = await this.eventModel.findOne({ $or: searchConditions }).exec();
      }
      if (!event) throw new NotFoundException('Event not found');

      congress = await this.congressModel.create({
        eventId: event._id,
        logo: 'placeholder-logo',
        banner: 'placeholder-banner',
        maxWorkshopsPerUser: 1, // default
      });
    }

    // Normalize and coerce input types
    const payload: any = {
      congressId: congress._id,
      title: workshopData.title,
      description: workshopData.description,
      capacity: Number(workshopData.capacity) || 0,
      location: workshopData.location,
      startAt: workshopData.startAt ? new Date(workshopData.startAt) : undefined,
      endAt: workshopData.endAt ? new Date(workshopData.endAt) : undefined,
      tags: Array.isArray(workshopData.tags) ? workshopData.tags : [],
      speakers: Array.isArray(workshopData.speakers) ? workshopData.speakers : [],
      facilitators: Array.isArray(workshopData.facilitators) ? workshopData.facilitators : [],
    };

    return this.congressWorkshopModel.create(payload);
  }

  async getWorkshops(congressId: string) {
    const congress = await this.resolveCongress(congressId);
    if (!congress) {
      // Gracefully return empty list if congress/event can't be resolved
      return [];
    }

    const workshops = await this.congressWorkshopModel.find({ congressId: congress._id }).exec();

    // Normalize response: include enrollmentsCount and flatten fields
    const withCounts = await Promise.all(
      workshops.map(async (w: any) => {
        const count = await this.workshopEnrollmentModel.countDocuments({ workshopId: w._id }).exec();
        return {
          _id: w._id,
          congressId: w.congressId,
          title: w.title,
          description: w.description,
          capacity: w.capacity,
          location: w.location,
          startAt: w.startAt,
          endAt: w.endAt,
          tags: w.tags || [],
          speakers: w.speakers || [],
          facilitators: w.facilitators || [],
          enrollmentsCount: count,
        };
      })
    );
    return withCounts;
  }

  async getWorkshopDetails(workshopId: string) {
    const workshop: any = await this.congressWorkshopModel.findById(workshopId).exec();
    
    if (!workshop) throw new NotFoundException('Workshop not found');
    const enrollments = await this.workshopEnrollmentModel
      .find({ workshopId })
      .populate('user', 'name email')
      .exec();
    return {
      _id: workshop._id,
      congressId: workshop.congressId,
      title: workshop.title,
      description: workshop.description,
      capacity: workshop.capacity,
      location: workshop.location,
      startAt: workshop.startAt,
      endAt: workshop.endAt,
      tags: workshop.tags || [],
      speakers: workshop.speakers || [],
      facilitators: workshop.facilitators || [],
      enrollments,
      enrollmentsCount: enrollments.length,
    };
  }

  async updateWorkshop(workshopId: string, updateData: any) {
    const workshop = await this.congressWorkshopModel.findById(workshopId).exec();
    if (!workshop) throw new NotFoundException('Workshop not found');

    const payload: any = {
      ...(updateData.title !== undefined ? { title: updateData.title } : {}),
      ...(updateData.description !== undefined ? { description: updateData.description } : {}),
      ...(updateData.capacity !== undefined ? { capacity: Number(updateData.capacity) || 0 } : {}),
      ...(updateData.location !== undefined ? { location: updateData.location } : {}),
      ...(updateData.startAt !== undefined ? { startAt: updateData.startAt ? new Date(updateData.startAt) : undefined } : {}),
      ...(updateData.endAt !== undefined ? { endAt: updateData.endAt ? new Date(updateData.endAt) : undefined } : {}),
      ...(updateData.tags !== undefined ? { tags: Array.isArray(updateData.tags) ? updateData.tags : [] } : {}),
      ...(updateData.speakers !== undefined ? { speakers: Array.isArray(updateData.speakers) ? updateData.speakers : [] } : {}),
      ...(updateData.facilitators !== undefined ? { facilitators: Array.isArray(updateData.facilitators) ? updateData.facilitators : [] } : {}),
    };

    return this.congressWorkshopModel.findByIdAndUpdate(workshopId, payload, { new: true }).exec();
  }

  async deleteWorkshop(workshopId: string) {
    return this.congressWorkshopModel.findByIdAndDelete(workshopId).exec();
  }

  async getWorkshopEnrollments(workshopId: string) {
    return this.workshopEnrollmentModel.find({ workshopId })
      .populate('user', 'name email')
      .exec();
  }

  async enrollInWorkshop(congressIdOrEventId: string, workshopId: string, userId: string) {
    const congress = await this.resolveCongress(congressIdOrEventId);
    if (!congress) throw new NotFoundException('Congress not found');

    const workshop = await this.congressWorkshopModel.findById(workshopId)
      .populate('enrollments')
      .exec();
    
    if (!workshop) throw new NotFoundException('Workshop not found');

    const alreadyEnrolled = await this.workshopEnrollmentModel.findOne({ 
      workshopId, 
      userId 
    }).exec();
    
    if (alreadyEnrolled) throw new ConflictException('Already enrolled');

    return this.workshopEnrollmentModel.create({ 
      workshopId, 
      userId 
    });
  }

  async updateWorkshopCapacity(workshopId: string) {
    const workshop = await this.congressWorkshopModel.findById(workshopId)
      .populate('enrollments')
      .exec();
    
    if (!workshop) throw new NotFoundException('Workshop not found');

    return this.congressWorkshopModel.findByIdAndUpdate(
      workshopId,
      { capacity: (workshop as any).enrollments.length },
      { new: true }
    ).exec();
  }
}