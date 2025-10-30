import { Injectable, NotFoundException, ConflictException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Congress, CongressDocument } from '../schemas/congress.schema';
import { UserWorkshopSelection, UserWorkshopSelectionDocument } from '../schemas/user-workshop-selection.schema';
import { UserRoomAssignment, UserRoomAssignmentDocument } from '../schemas/user-room-assignment.schema';
import { CongressWorkshop, CongressWorkshopDocument } from '../schemas/congress-workshop.schema';
import { Room, RoomDocument } from '../schemas/room.schema';
import { Event, EventDocument } from '../../event/schemas/event.schema';
import { Registration, RegistrationDocument } from '../../event-registration/schemas/registration.schema';
import { User, UserDocument } from '../../user/schemas/user.schema';
import { CreateWorkshopSelectionDto, UpdateWorkshopSelectionDto, WorkshopSelectionResponseDto } from '../dto/user-workshop-selection.dto';
import { CreateRoomAssignmentDto, UpdateRoomAssignmentDto, RoomAssignmentResponseDto } from '../dto/user-room-assignment.dto';

@Injectable()
export class UserEventManagementService {
  constructor(
    @InjectModel(Congress.name) private congressModel: Model<CongressDocument>,
    @InjectModel(UserWorkshopSelection.name) private userWorkshopSelectionModel: Model<UserWorkshopSelectionDocument>,
    @InjectModel(UserRoomAssignment.name) private userRoomAssignmentModel: Model<UserRoomAssignmentDocument>,
    @InjectModel(CongressWorkshop.name) private congressWorkshopModel: Model<CongressWorkshopDocument>,
    @InjectModel(Room.name) private roomModel: Model<RoomDocument>,
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(Registration.name) private registrationModel: Model<RegistrationDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  private ensureObjectId(id: string, fieldName: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`Invalid ${fieldName} ID`);
    }
    return new Types.ObjectId(id);
  }

  private async resolveEventObjectId(eventIdentifier: string): Promise<Types.ObjectId | null> {
    if (Types.ObjectId.isValid(eventIdentifier)) {
      return new Types.ObjectId(eventIdentifier);
    }

    let searchConditions: any[] = [{ slug: eventIdentifier }];
    const numericId = parseInt(eventIdentifier, 10);
    if (!isNaN(numericId)) {
      searchConditions.push({ seriesId: numericId });
    }

    const event = await this.eventModel.findOne({ $or: searchConditions }).exec();
    return event ? event._id as Types.ObjectId : null;
  }

  private async verifyUserAccess(eventId: string, userId: string): Promise<{ isOrganizer: boolean; registration?: RegistrationDocument }> {
    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const userObjectId = this.ensureObjectId(userId, 'userId');

    // Check if user is an organizer of this event
    const event = await this.eventModel.findById(eventObjectId).exec();
    const isOrganizer = event?.organizerIds?.some((orgId: any) => orgId.toString() === userId) || false;

    if (isOrganizer) {
      return { isOrganizer: true };
    }

    // If not organizer, check registration
    const registration = await this.registrationModel.findOne({
      eventId: eventObjectId,
      userId: userObjectId,
      status: 'CONFIRMED'
    }).exec();

    if (!registration) {
      throw new ForbiddenException('User is not confirmed for this event');
    }

    return { isOrganizer: false, registration };
  }

  // Workshop Selection Methods
  async getAvailableWorkshops(eventId: string, userId: string): Promise<any> {
    await this.verifyUserAccess(eventId, userId);

    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const congress = await this.congressModel.findOne({ eventId: eventObjectId }).exec();
    if (!congress) {
      return { workshops: [], maxWorkshopsPerUser: 1, currentSelectionsCount: 0 };
    }

    const maxWorkshopsPerUser = congress.maxWorkshopsPerUser || 1;

    const userObjectId = this.ensureObjectId(userId, 'userId');
    const userSelections = await this.userWorkshopSelectionModel.find({
      eventId: eventObjectId,
      userId: userObjectId,
      status: { $in: ['SELECTED', 'CONFIRMED', 'PENDING_PRIORITY'] }
    }).exec();

    const currentSelectionsCount = userSelections.length;
    const selectedWorkshopIds = userSelections.map(selection => selection.workshopId.toString());

    const workshops = await this.congressWorkshopModel.find({
      congressId: congress._id
    }).exec();

    const workshopsWithCapacity = await Promise.all(
      workshops.map(async (workshop) => {
        const currentSelections = await this.userWorkshopSelectionModel.countDocuments({
          workshopId: workshop._id,
          status: { $in: ['SELECTED', 'CONFIRMED', 'PENDING_PRIORITY'] }
        }).exec();

        return {
          _id: workshop._id,
          title: workshop.title,
          description: workshop.description,
          capacity: workshop.capacity,
          currentSelections,
          availableSpots: Math.max(0, workshop.capacity - currentSelections),
          location: workshop.location,
          startAt: workshop.startAt,
          endAt: workshop.endAt,
          tags: workshop.tags,
          speakers: workshop.speakers,
          facilitators: workshop.facilitators,
          isSelected: selectedWorkshopIds.includes(workshop._id.toString()),
          isFull: currentSelections >= workshop.capacity
        };
      })
    );

    return {
      availableWorkshops: workshopsWithCapacity,
      maxWorkshopsPerUser,
      currentSelectionsCount,
      isComplete: currentSelectionsCount === maxWorkshopsPerUser
    };
  }

  async selectWorkshop(eventId: string, userId: string, createDto: CreateWorkshopSelectionDto, workshopIdParam: string): Promise<WorkshopSelectionResponseDto> {
    await this.verifyUserAccess(eventId, userId);

    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const userObjectId = this.ensureObjectId(userId, 'userId');
    const workshopObjectId = this.ensureObjectId(workshopIdParam, 'workshopId');

    const congress = await this.congressModel.findOne({ eventId: eventObjectId }).exec();
    if (!congress) {
      throw new NotFoundException('No congress found for this event');
    }

    const workshop = await this.congressWorkshopModel.findOne({
      _id: workshopObjectId,
      congressId: congress._id
    }).exec();
    if (!workshop) {
      throw new NotFoundException('Workshop not found or does not belong to this event');
    }

    const userSelections = await this.userWorkshopSelectionModel.find({
      eventId: eventObjectId,
      userId: userObjectId,
      status: { $in: ['SELECTED', 'CONFIRMED', 'PENDING_PRIORITY'] }
    }).exec();

    const maxWorkshopsPerUser = congress.maxWorkshopsPerUser || 1;
    const currentSelectionsCount = userSelections.length;

    if (currentSelectionsCount >= maxWorkshopsPerUser) {
      throw new ConflictException(`You can select at most ${maxWorkshopsPerUser} workshop(s).`);
    }

    const existingSelection = await this.userWorkshopSelectionModel.findOne({
      eventId: eventObjectId,
      userId: userObjectId,
      workshopId: workshopObjectId,
      status: { $in: ['SELECTED', 'CONFIRMED', 'PENDING_PRIORITY'] }
    }).exec();

    if (existingSelection) {
      throw new ConflictException('Workshop already selected');
    }

    const cancelledSelection = await this.userWorkshopSelectionModel.findOne({
      eventId: eventObjectId,
      userId: userObjectId,
      workshopId: workshopObjectId,
      status: 'CANCELLED'
    }).exec();

    if (cancelledSelection) {
      cancelledSelection.status = 'PENDING_PRIORITY';
      cancelledSelection.selectedAt = new Date();
      cancelledSelection.cancelledAt = undefined;
      if (createDto.priority) cancelledSelection.priority = createDto.priority;
      if (createDto.notes) cancelledSelection.notes = createDto.notes;
      await cancelledSelection.save();
      return this.formatWorkshopSelectionResponse(cancelledSelection, workshop);
    }

    const currentSelections = await this.userWorkshopSelectionModel.countDocuments({
      workshopId: workshopObjectId,
      status: { $in: ['SELECTED', 'CONFIRMED', 'PENDING_PRIORITY'] }
    }).exec();

    if (currentSelections >= workshop.capacity) {
      throw new ConflictException('Workshop is full');
    }

    const selection = await this.userWorkshopSelectionModel.create({
      eventId: eventObjectId,
      userId: userObjectId,
      workshopId: workshopObjectId,
      status: 'PENDING_PRIORITY',
      selectedAt: new Date(),
      notes: createDto.notes,
      priority: createDto.priority
    });

    return this.formatWorkshopSelectionResponse(selection, workshop);
  }

  async getUserWorkshops(eventId: string, userId: string): Promise<WorkshopSelectionResponseDto[]> {
    await this.verifyUserAccess(eventId, userId);

    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const userObjectId = this.ensureObjectId(userId, 'userId');

    const selections = await this.userWorkshopSelectionModel.find({
      eventId: eventObjectId,
      userId: userObjectId
    }).sort({ priority: 1 }).populate('workshopId').exec();

    return selections.map(selection =>
      this.formatWorkshopSelectionResponse(selection, selection.workshopId as any)
    );
  }

  async cancelWorkshopSelection(eventId: string, userId: string, workshopId: string): Promise<void> {
    await this.verifyUserAccess(eventId, userId);

    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const userObjectId = this.ensureObjectId(userId, 'userId');
    if (!Types.ObjectId.isValid(workshopId)) {
      throw new BadRequestException('Invalid workshopId');
    }
    const workshopObjectId = new Types.ObjectId(workshopId);

    const selection = await this.userWorkshopSelectionModel.findOne({
      eventId: eventObjectId,
      userId: userObjectId,
      workshopId: workshopObjectId,
      status: { $ne: 'CANCELLED' }
    }).exec();

    if (!selection) {
      throw new NotFoundException('Workshop selection not found');
    }

    selection.status = 'CANCELLED';
    selection.cancelledAt = new Date();
    await selection.save();
  }

  async submitUserSelections(eventId: string, userId: string): Promise<any> {
    await this.verifyUserAccess(eventId, userId);

    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const userObjectId = this.ensureObjectId(userId, 'userId');
    const congress = await this.congressModel.findOne({ eventId: eventObjectId }).exec();
    if (!congress) {
      throw new NotFoundException('No congress found for this event');
    }

    const maxWorkshopsPerUser = congress.maxWorkshopsPerUser || 1;

    const selections = await this.userWorkshopSelectionModel.find({
      eventId: eventObjectId,
      userId: userObjectId,
      status: { $in: ['SELECTED', 'PENDING_PRIORITY'] }
    }).sort({ priority: 1 }).exec();

    if (selections.length !== maxWorkshopsPerUser) {
      throw new BadRequestException(`Must have exactly ${maxWorkshopsPerUser} selections to submit. Found: ${selections.length}`);
    }

    const priorities = selections.map(s => s.priority).filter(p => p !== undefined);
    const uniquePriorities = [...new Set(priorities)].sort((a, b) => a - b);
    for (let i = 1; i <= maxWorkshopsPerUser; i++) {
      if (uniquePriorities[i - 1] !== i) {
        throw new BadRequestException(`Priorities must be unique consecutive numbers from 1 to ${maxWorkshopsPerUser}.`);
      }
    }

    await Promise.all(
      selections.map(async (selection) => {
        selection.status = 'CONFIRMED';
        selection.confirmedAt = new Date();
        await selection.save();
      })
    );

    return {
      success: true,
      submitted: maxWorkshopsPerUser,
      message: `Successfully confirmed ${maxWorkshopsPerUser} workshop selections.`
    };
  }

  async submitPrioritySelections(eventId: string, userId: string, rankings: { workshopId: string; priority: number; notes?: string }[]): Promise<any> {
    try {
      console.log(`[submitPrioritySelections] Starting for eventId: ${eventId}, userId: ${userId}, rankings:`, rankings);

      // Validate input parameters
      if (!eventId || !userId || !rankings || !Array.isArray(rankings)) {
        console.error(`[submitPrioritySelections] Invalid input parameters:`, { eventId, userId, rankings });
        throw new BadRequestException('Invalid input parameters');
      }

      await this.verifyUserAccess(eventId, userId);

      const eventObjectId = await this.resolveEventObjectId(eventId);
      if (!eventObjectId) {
        console.error(`[submitPrioritySelections] Event not found: ${eventId}`);
        throw new NotFoundException('Event not found');
      }

      const userObjectId = this.ensureObjectId(userId, 'userId');
      const congress = await this.congressModel.findOne({ eventId: eventObjectId }).exec();
      if (!congress) {
        console.error(`[submitPrioritySelections] No congress found for event: ${eventId}`);
        throw new NotFoundException('No congress found for this event');
      }

      const maxWorkshopsPerUser = congress.maxWorkshopsPerUser || 1;
      console.log(`[submitPrioritySelections] Max workshops per user: ${maxWorkshopsPerUser}, provided: ${rankings.length}`);
      
      if (rankings.length !== maxWorkshopsPerUser) {
        throw new BadRequestException(`You must rank exactly ${maxWorkshopsPerUser} workshops. Provided: ${rankings.length}`);
      }

      // Validate priorities
      const priorities = rankings.map(r => r.priority).filter(p => p !== null && p !== undefined);
      const uniquePriorities = [...new Set(priorities)].sort((a, b) => a - b);
      
      console.log(`[submitPrioritySelections] Priorities: ${priorities}, unique: ${uniquePriorities}`);
      
      if (uniquePriorities.length !== maxWorkshopsPerUser) {
        throw new BadRequestException(`Must provide exactly ${maxWorkshopsPerUser} unique priorities. Provided: ${uniquePriorities.length}`);
      }
      
      for (let i = 1; i <= maxWorkshopsPerUser; i++) {
        if (uniquePriorities[i - 1] !== i) {
          throw new BadRequestException(`Priorities must be unique consecutive numbers from 1 to ${maxWorkshopsPerUser}. Found gaps or duplicates.`);
        }
      }

      // Note: We'll handle existing selections individually in the creation loop
      // to avoid constraint violations and provide better error handling

      // Create new selections
      let newSelections;
      try {
        newSelections = await Promise.all(
          rankings.map(async ({ workshopId, priority, notes }) => {
            try {
              const workshopObjectId = this.ensureObjectId(workshopId, 'workshopId');

              const workshop = await this.congressWorkshopModel.findOne({
                _id: workshopObjectId,
                congressId: congress._id
              }).exec();
              
              if (!workshop) {
                console.error(`[submitPrioritySelections] Workshop not found: ${workshopId} for congress: ${congress._id}`);
                throw new NotFoundException(`Workshop ${workshopId} not found for this event`);
              }

              // Check if user already has a selection for this workshop (including cancelled ones)
              const existingUserSelection = await this.userWorkshopSelectionModel.findOne({
                eventId: eventObjectId,
                userId: userObjectId,
                workshopId: workshopObjectId
              }).exec();

              let selection;
              if (existingUserSelection) {
                // Update existing selection
                console.log(`[submitPrioritySelections] Updating existing selection for workshop ${workshop.title}`);
                existingUserSelection.status = 'PENDING_PRIORITY';
                existingUserSelection.priority = priority || null;
                existingUserSelection.selectedAt = new Date();
                existingUserSelection.notes = notes || '';
                existingUserSelection.cancelledAt = undefined;
                existingUserSelection.confirmedAt = undefined;
                await existingUserSelection.save();
                selection = existingUserSelection;
              } else {
                // Create new selection
                const currentSelections = await this.userWorkshopSelectionModel.countDocuments({
                  workshopId: workshopObjectId,
                  status: { $in: ['PENDING_PRIORITY', 'SELECTED', 'CONFIRMED'] }
                }).exec();

                console.log(`[submitPrioritySelections] Workshop ${workshop.title} - current: ${currentSelections}, capacity: ${workshop.capacity}`);

                if (currentSelections >= workshop.capacity) {
                  console.warn(`[submitPrioritySelections] Workshop ${workshop.title} is full, but allowing waitlist`);
                }

                const selectionData = {
                  eventId: eventObjectId,
                  userId: userObjectId,
                  workshopId: workshopObjectId,
                  status: 'PENDING_PRIORITY',
                  priority: priority || null,
                  selectedAt: new Date(),
                  notes: notes || ''
                };
                
                console.log(`[submitPrioritySelections] Creating new selection with data:`, selectionData);
                
                selection = await this.userWorkshopSelectionModel.create(selectionData);
              }

              console.log(`[submitPrioritySelections] Created selection for workshop ${workshop.title} with priority ${priority}`);
              return selection;
            } catch (error) {
              console.error(`[submitPrioritySelections] Error creating selection for workshop ${workshopId}:`, error);
              throw error;
            }
          })
        );
      } catch (dbError) {
        console.error(`[submitPrioritySelections] Database error when creating new selections:`, dbError);
        throw new BadRequestException('Database error when creating new selections');
      }

      console.log(`[submitPrioritySelections] Successfully created ${newSelections.length} selections`);

      return {
        success: true,
        submittedRankings: rankings.length,
        message: `Successfully submitted rankings for ${maxWorkshopsPerUser} workshops.`
      };
    } catch (error) {
      console.error(`[submitPrioritySelections] Error:`, error);
      throw error;
    }
  }

  // Room Assignment Methods
  async getUserRoom(eventId: string, userId: string): Promise<RoomAssignmentResponseDto | null> {
    await this.verifyUserAccess(eventId, userId);

    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const userObjectId = this.ensureObjectId(userId, 'userId');

    const assignment = await this.userRoomAssignmentModel.findOne({
      eventId: eventObjectId,
      userId: userObjectId
    }).populate('roomId').exec();

    if (!assignment) {
      return null;
    }

    const roommates = await this.userRoomAssignmentModel.find({
      eventId: eventObjectId,
      roomId: assignment.roomId,
      userId: { $ne: userObjectId },
      status: { $in: ['ASSIGNED', 'CONFIRMED'] }
    }).populate('userId', 'name email photo').exec();

    return this.formatRoomAssignmentResponse(assignment, assignment.roomId as any, roommates);
  }

  async checkInToRoom(eventId: string, userId: string): Promise<RoomAssignmentResponseDto> {
    await this.verifyUserAccess(eventId, userId);

    const eventObjectId = await this.resolveEventObjectId(eventId);
    if (!eventObjectId) {
      throw new NotFoundException('Event not found');
    }

    const userObjectId = this.ensureObjectId(userId, 'userId');

    const assignment = await this.userRoomAssignmentModel.findOne({
      eventId: eventObjectId,
      userId: userObjectId
    }).populate('roomId').exec();

    if (!assignment) {
      throw new NotFoundException('No room assignment found');
    }

    if (assignment.status === 'CANCELLED') {
      throw new BadRequestException('Room assignment is cancelled');
    }

    assignment.status = 'CONFIRMED';
    assignment.confirmedAt = new Date();
    assignment.checkInTime = new Date();
    await assignment.save();

    const roommates = await this.userRoomAssignmentModel.find({
      eventId: eventObjectId,
      roomId: assignment.roomId,
      userId: { $ne: userObjectId },
      status: { $in: ['ASSIGNED', 'CONFIRMED'] }
    }).populate('userId', 'name email photo').exec();

    return this.formatRoomAssignmentResponse(assignment, assignment.roomId as any, roommates);
  }

  // Helper methods for formatting responses
  private formatWorkshopSelectionResponse(selection: UserWorkshopSelectionDocument, workshop: any): WorkshopSelectionResponseDto {
    return {
      _id: selection._id.toString(),
      eventId: selection.eventId.toString(),
      userId: selection.userId.toString(),
      workshopId: selection.workshopId.toString(),
      status: selection.status as any,
      selectedAt: selection.selectedAt,
      confirmedAt: selection.confirmedAt,
      cancelledAt: selection.cancelledAt,
      notes: selection.notes,
      priority: selection.priority,
      workshop: workshop ? {
        _id: workshop._id.toString(),
        title: workshop.title,
        description: workshop.description,
        capacity: workshop.capacity,
        location: workshop.location,
        startAt: workshop.startAt,
        endAt: workshop.endAt,
        tags: workshop.tags,
        speakers: workshop.speakers,
        facilitators: workshop.facilitators
      } : undefined
    };
  }

  async getAllUserWorkshopSelections(eventId: string, organizerId: string): Promise<any> {
    try {
      // Verify organizer role
      const organizer = await this.userModel.findById(organizerId).select('role').exec();
      if (!organizer || organizer.role !== 'ORGANIZER') {
        throw new ForbiddenException('You must be an organizer to access this resource');
      }

      // Verify organizer is registered for the event
      // await this.verifyUserRegistration(eventId, organizerId); // Skip for organizers

      const eventObjectId = await this.resolveEventObjectId(eventId);
      if (!eventObjectId) {
        throw new NotFoundException('Event not found');
      }

      const congress = await this.congressModel.findOne({ eventId: eventObjectId }).exec();
      if (!congress) {
        throw new NotFoundException('No congress found for this event');
      }

      const selections = await this.userWorkshopSelectionModel
        .find({
          eventId: eventObjectId,
          status: { $in: ['PENDING_PRIORITY', 'SELECTED', 'CONFIRMED'] }
        })
        .populate('userId', 'name email photo')
        .populate('workshopId', 'title description location startAt endAt tags speakers facilitators capacity')
        .sort({ 'userId': 1, 'priority': 1 })
        .exec();

      if (selections.length === 0) {
        return {
          users: [],
          totalUsers: 0,
          totalSelections: 0,
          message: 'No workshop selections found for this event.'
        };
      }

      // Group by user
      const usersMap = new Map();
      // Compute current selections per workshop
      const workshopCurrentSelections = new Map<string, number>();
      selections.forEach(sel => {
        const status = sel.status as string;
        if (['PENDING_PRIORITY', 'SELECTED', 'CONFIRMED'].includes(status)) {
          const workshopId = (sel.workshopId as any)._id.toString();
          workshopCurrentSelections.set(workshopId, (workshopCurrentSelections.get(workshopId) || 0) + 1);
        }
      });

      selections.forEach(selection => {
        const userIdStr = selection.userId._id.toString();
        if (!usersMap.has(userIdStr)) {
          usersMap.set(userIdStr, {
            user: {
              _id: userIdStr,
              name: (selection.userId as any).name,
              email: (selection.userId as any).email,
              photo: (selection.userId as any).photo
            },
            selections: [],
            summary: {
              total: 0,
              pending: 0,
              selected: 0,
              confirmed: 0
            }
          });
        }
        const userData = usersMap.get(userIdStr);
        const workshopIdStr = (selection.workshopId as any)._id.toString();
        const currentSelections = workshopCurrentSelections.get(workshopIdStr) || 0;
        const capacity = (selection.workshopId as any).capacity || 0;
        userData.selections.push({
          _id: selection._id.toString(),
          workshop: selection.workshopId,
          status: selection.status,
          priority: selection.priority,
          notes: selection.notes || '',
          selectedAt: selection.selectedAt,
          availableSpots: Math.max(0, capacity - currentSelections)
        });
        userData.summary.total++;
        switch (selection.status) {
          case 'PENDING_PRIORITY': userData.summary.pending++; break;
          case 'SELECTED': userData.summary.selected++; break;
          case 'CONFIRMED': userData.summary.confirmed++; break;
        }
      });

      const allUsers = Array.from(usersMap.values()).sort((a, b) => a.user.name.localeCompare(b.user.name));

      return {
        users: allUsers,
        totalUsers: allUsers.length,
        totalSelections: selections.length,
        maxWorkshopsPerUser: congress.maxWorkshopsPerUser || 1,
        congressInfo: {
          _id: congress._id.toString(),
          maxWorkshopsPerUser: congress.maxWorkshopsPerUser || 1
        }
      };
    } catch (error) {
      console.error('[getAllUserWorkshopSelections] Error:', error);
      throw error;
    }
  }

  private formatRoomAssignmentResponse(assignment: UserRoomAssignmentDocument, room: any, roommates: any[]): RoomAssignmentResponseDto {
    return {
      _id: assignment._id.toString(),
      eventId: assignment.eventId.toString(),
      userId: assignment.userId.toString(),
      roomId: assignment.roomId.toString(),
      status: assignment.status as any,
      assignedAt: assignment.assignedAt,
      confirmedAt: assignment.confirmedAt,
      cancelledAt: assignment.cancelledAt,
      checkInTime: assignment.checkInTime,
      checkOutTime: assignment.checkOutTime,
      notes: assignment.notes,
      preferences: assignment.preferences,
      room: room ? {
        _id: room._id.toString(),
        name: room.name,
        capacity: room.capacity,
        gender: room.gender,
        currentOccupancy: room.currentOccupancy
      } : undefined,
      roommates: roommates.map(roommate => ({
        _id: roommate.userId._id.toString(),
        name: roommate.userId.name,
        email: roommate.userId.email,
        photo: roommate.userId.photo
      }))
    };
  }
}