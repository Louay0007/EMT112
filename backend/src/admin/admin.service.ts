import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../user/schemas/user.schema';
import { Event, EventDocument } from '../event/schemas/event.schema';
import { EventSponsor, EventSponsorDocument } from '../event/schemas/event-sponsor.schema';
import { Registration, RegistrationDocument } from '../event-registration/schemas/registration.schema';
import { Feedback, FeedbackDocument } from '../organizer/feedback/schemas/feedback.schema';
import { AdminCreateUserDto, AdminUpdateUserDto } from './dto/admin-user.dto';
import { AdminCreateEventDto, AdminUpdateEventDto } from './dto/admin-event.dto';
import { AnalyticsEventFilterDto } from './dto/admin-analytics.dto';
import { UserRole } from '../common/enums/user-role.enum';
import { EventStatus } from '../common/enums/event.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AdminService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(EventSponsor.name) private eventSponsorModel: Model<EventSponsorDocument>,
    @InjectModel(Registration.name) private registrationModel: Model<RegistrationDocument>,
    @InjectModel(Feedback.name) private feedbackModel: Model<FeedbackDocument>,
  ) {}

  // --- User CRUD ---
  async getAllUsers() {
    return this.userModel.find({}, {
      _id: 1,
      email: 1,
      name: 1,
      role: 1,
      isEmailVerified: 1,
      createdAt: 1,
      updatedAt: 1,
    }).sort({ createdAt: -1 }).exec();
  }

  async createUser(dto: AdminCreateUserDto) {
    const existing = await this.userModel.findOne({ email: dto.email }).exec();
    if (existing) throw new ConflictException('User with this email already exists');
    const hashed = await bcrypt.hash(dto.password, 10);
    const user = await this.userModel.create({
      ...dto,
      password: hashed,
      isEmailVerified: true,
    });
    return {
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      createdAt: (user as any).createdAt,
      updatedAt: (user as any).updatedAt,
    };
  }

  async updateUser(id: string, dto: AdminUpdateUserDto) {
    const user = await this.userModel.findById(id).exec();
    if (!user) throw new NotFoundException('User not found');
    if (dto.email && dto.email !== user.email) {
      const exists = await this.userModel.findOne({ email: dto.email }).exec();
      if (exists) throw new ConflictException('Email is already in use');
    }
    const updatedUser = await this.userModel.findByIdAndUpdate(
      id,
      dto,
      { new: true, select: '_id email name role isEmailVerified updatedAt' }
    ).exec();
    return updatedUser;
  }

  async deleteUser(id: string) {
    await this.userModel.findByIdAndDelete(id).exec();
    return;
  }

  // --- Event CRUD ---
  async getAllEvents() {
    const events = await this.eventModel.find({})
      .populate('organizerIds', '_id name email')
      .sort({ date: 1 })
      .exec();

    // Get registration counts for each event
    const eventsWithCounts = await Promise.all(
      events.map(async (event) => {
        const registrationCount = await this.registrationModel.countDocuments({
          eventId: event._id
        }).exec();

        return {
          ...event.toObject(),
          registrationsCount: registrationCount,
        };
      })
    );

    return eventsWithCounts;
  }

  async createEvent(dto: AdminCreateEventDto) {
    // Generate slug
    const slug = dto.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Math.random().toString(36).substring(2, 8);
    
    const event = await this.eventModel.create({
      ...dto,
      slug,
    });

    // Create sponsors if provided
    if (dto.sponsors && dto.sponsors.length > 0) {
      await this.eventSponsorModel.create(
        dto.sponsors.map(s => ({
          eventId: event._id,
          name: s.name,
          tier: s.tier,
          logoUrl: (s as any).logoUrl,
        }))
      );
    }

    return event;
  }

  async updateEvent(id: string, dto: AdminUpdateEventDto) {
    const event = await this.eventModel.findByIdAndUpdate(id, dto, { new: true }).exec();
    
    if (dto.sponsors) {
      await this.eventSponsorModel.deleteMany({ eventId: id }).exec();
      if (dto.sponsors.length > 0) {
        await this.eventSponsorModel.create(
          dto.sponsors.map(s => ({
            eventId: id,
            name: s.name,
            tier: s.tier,
            logoUrl: (s as any).logoUrl,
          }))
        );
      }
    }

    return event;
  }

  async deleteEvent(id: string) {
    // Delete related records
    await this.eventSponsorModel.deleteMany({ eventId: id }).exec();
    await this.registrationModel.deleteMany({ eventId: id }).exec();
    await this.feedbackModel.deleteMany({ eventId: id }).exec();
    
    // Delete the event
    await this.eventModel.findByIdAndDelete(id).exec();
    return;
  }

  async confirmEvent(id: string) {
    return this.eventModel.findByIdAndUpdate(
      id,
      { status: EventStatus.PUBLISHED },
      { new: true }
    ).exec();
  }

  // --- Organizers & Speakers ---
  async getAllOrganizers() {
    return this.userModel.find(
      { role: UserRole.ORGANIZER },
      { _id: 1, name: 1, email: 1 }
    ).exec();
  }

  async getAllSpeakers() {
    return this.userModel.find(
      { role: UserRole.SPEAKER },
      { _id: 1, name: 1, email: 1 }
    ).exec();
  }

  // --- Analytics ---
  async getAnalyticsSummary() {
    const startOfMonth = new Date();
    startOfMonth.setMonth(startOfMonth.getMonth() - 1);
    startOfMonth.setDate(1);
    
    const [
      totalEvents,
      activeUsers,
      totalRegistrations,
      lastMonthNewEvents,
      thisMonthNewEvents,
      lastMonthActiveUsers,
      thisMonthActiveUsers,
      lastMonthRegistrations,
      thisMonthRegistrations,
    ] = await Promise.all([
      this.eventModel.countDocuments().exec(),
      this.userModel.countDocuments({ isEmailVerified: true }).exec(),
      this.registrationModel.countDocuments({ status: 'CONFIRMED' }).exec(),
      
      this.eventModel.countDocuments({
        createdAt: {
          $gte: new Date(new Date().setMonth(new Date().getMonth() - 2)),
          $lt: startOfMonth
        },
      }).exec(),
      this.eventModel.countDocuments({
        createdAt: { $gte: startOfMonth },
      }).exec(),
      
      this.userModel.countDocuments({
        isEmailVerified: true,
        createdAt: {
          $gte: new Date(new Date().setMonth(new Date().getMonth() - 2)),
          $lt: startOfMonth
        },
      }).exec(),
      this.userModel.countDocuments({
        isEmailVerified: true,
        createdAt: { $gte: startOfMonth },
      }).exec(),
      
      this.registrationModel.countDocuments({
        status: 'CONFIRMED',
        createdAt: {
          $gte: new Date(new Date().setMonth(new Date().getMonth() - 2)),
          $lt: startOfMonth
        },
      }).exec(),
      this.registrationModel.countDocuments({
        status: 'CONFIRMED',
        createdAt: { $gte: startOfMonth },
      }).exec(),
    ]);

    // Calculate growth rates
    const calculateGrowth = (current: number, previous: number) => {
      if (previous === 0) return current > 0 ? 100 : 0;
      return ((current - previous) / previous) * 100;
    };

    const eventsGrowth = calculateGrowth(thisMonthNewEvents, lastMonthNewEvents);
    const usersGrowth = calculateGrowth(thisMonthActiveUsers, lastMonthActiveUsers);
    const registrationsGrowth = calculateGrowth(thisMonthRegistrations, lastMonthRegistrations);
    
    const overallGrowth = (
      (eventsGrowth * 0.3) +
      (usersGrowth * 0.3) +
      (registrationsGrowth * 0.4)
    );

    return {
      stats: [
        { 
          title: 'Total Events', 
          value: totalEvents, 
          change: `${eventsGrowth.toFixed(1)}%`,
          trend: eventsGrowth >= 0 ? 'up' : 'down'
        },
        { 
          title: 'Active Users', 
          value: activeUsers, 
          change: `${usersGrowth.toFixed(1)}%`,
          trend: usersGrowth >= 0 ? 'up' : 'down'
        },
        { 
          title: 'Total Registrations', 
          value: totalRegistrations, 
          change: `${registrationsGrowth.toFixed(1)}%`,
          trend: registrationsGrowth >= 0 ? 'up' : 'down'
        },
        { 
          title: 'Growth Rate', 
          value: `${Math.abs(overallGrowth).toFixed(1)}%`, 
          change: `${overallGrowth >= 0 ? '+' : '-'}${Math.abs(overallGrowth).toFixed(1)}%`,
          trend: overallGrowth >= 0 ? 'up' : 'down'
        },
      ]
    };
  }

  async getEventsOverTime(filter: AnalyticsEventFilterDto) {
    const startDate = filter.startDate || new Date(new Date().setMonth(new Date().getMonth() - 6));
    const endDate = filter.endDate || new Date();

    const events = await this.eventModel.find({
      date: {
        $gte: startDate,
        $lte: endDate,
      },
    }).exec();

    // Group events by date
    const eventsByDate = events.reduce((acc, event) => {
      const date = event.date.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = {
          total: 0,
          published: 0,
          registrations: 0
        };
      }
      acc[date].total++;
      if (event.status === EventStatus.PUBLISHED) {
        acc[date].published++;
      }
      return acc;
    }, {} as Record<string, any>);

    // Get registration counts for each date
    for (const date of Object.keys(eventsByDate)) {
      const eventIds = events
        .filter(e => e.date.toISOString().split('T')[0] === date)
        .map(e => e._id);
      
      if (eventIds.length > 0) {
        const registrations = await this.registrationModel.countDocuments({
          eventId: { $in: eventIds },
          status: 'CONFIRMED'
        }).exec();
        eventsByDate[date].registrations = registrations;
      }
    }

    return Object.entries(eventsByDate).map(([date, stats]) => ({
      date,
      total: stats.total,
      published: stats.published,
      registrations: stats.registrations
    }));
  }

  async getEventStatusDistribution() {
    const events = await this.eventModel.aggregate([
      {
        $match: {
          date: { $gte: new Date() }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalCapacity: { $sum: '$capacity' }
        }
      }
    ]).exec();

    // Get registration counts for each status
    const registrationCounts = await this.registrationModel.aggregate([
      {
        $lookup: {
          from: 'events',
          localField: 'eventId',
          foreignField: '_id',
          as: 'event'
        }
      },
      {
        $match: {
          'event.date': { $gte: new Date() }
        }
      },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 }
        }
      }
    ]).exec();

    return events.map(({ _id: status, count, totalCapacity }) => ({
      name: status,
      value: count,
      capacity: totalCapacity || 0,
      registrations: registrationCounts.find(r => r._id === 'CONFIRMED')?.count || 0
    }));
  }

  async getAttendanceTrend(filter: AnalyticsEventFilterDto) {
    const startDate = filter.startDate || new Date(new Date().setMonth(new Date().getMonth() - 6));
    const endDate = filter.endDate || new Date();

    const registrations = await this.registrationModel.find({
      createdAt: {
        $gte: startDate,
        $lte: endDate,
      },
    }).populate('eventId', 'category type').exec();

    // Group registrations by date
    const registrationsByDate = registrations.reduce((acc, reg) => {
      const date = (reg as any).createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = {
          total: 0,
          confirmed: 0,
          byCategory: {},
          byType: {}
        };
      }

      acc[date].total++;
      if (reg.status === 'CONFIRMED') {
        acc[date].confirmed++;
      }

      // Track by category
      if (reg.eventId && (reg.eventId as any).category) {
        const category = (reg.eventId as any).category;
        acc[date].byCategory[category] = (acc[date].byCategory[category] || 0) + 1;
      }

      // Track by type
      if (reg.eventId && (reg.eventId as any).type) {
        const type = (reg.eventId as any).type;
        acc[date].byType[type] = (acc[date].byType[type] || 0) + 1;
      }

      return acc;
    }, {} as Record<string, any>);

    return Object.entries(registrationsByDate).map(([date, stats]) => ({
      date,
      total: stats.total,
      confirmed: stats.confirmed,
      categories: stats.byCategory,
      types: stats.byType
    }));
  }
}