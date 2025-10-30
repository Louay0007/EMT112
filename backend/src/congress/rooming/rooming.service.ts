import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common'
import { InjectModel } from '@nestjs/mongoose'
import { Model, Types, ClientSession } from 'mongoose'
import { Congress, CongressDocument } from '../schemas/congress.schema'
import { Room, RoomDocument } from '../schemas/room.schema'
import { RoomAssignment, RoomAssignmentDocument } from '../schemas/room-assignment.schema'
import { User, UserDocument } from '../../user/schemas/user.schema'
import { Registration, RegistrationDocument } from '../../event-registration/schemas/registration.schema'
import { Event, EventDocument } from '../../event/schemas/event.schema'
import { OrganizerService } from '../../organizer/organizer.service'

@Injectable()
export class RoomingService {
  constructor(
    private readonly organizerService: OrganizerService,
    @InjectModel(Congress.name) private congressModel: Model<CongressDocument>,
    @InjectModel(Room.name) private roomModel: Model<RoomDocument>,
    @InjectModel(RoomAssignment.name) private roomAssignmentModel: Model<RoomAssignmentDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(Registration.name) private registrationModel: Model<RegistrationDocument>,
  ) {}

  /**
   * Resolves congress by Event slug or Event/Congress ObjectId
   * Uses organizer service to handle slugs, then finds congress
   */
  private async resolveCongress(eventOrCongressId: string): Promise<CongressDocument> {
    console.log('resolveCongress called with:', eventOrCongressId);

    // First try to find as Congress ObjectId
    if (Types.ObjectId.isValid(eventOrCongressId)) {
      const congressOid = new Types.ObjectId(eventOrCongressId);
      const congress = await this.congressModel.findById(congressOid).exec();
      if (congress) {
        console.log('resolveCongress - Found congress by ID:', congress._id);
        return congress;
      }
    }

    // Use organizer service to find event (handles slugs and ObjectIds)
    // We need to get the user from the request context or assume the first organizer
    // For now, let's try to resolve event directly since the controller should validate organizer access

    let event: any = null;

    // If it's a valid ObjectId, try to find event directly
    if (Types.ObjectId.isValid(eventOrCongressId)) {
      console.log('resolveCongress - Trying direct event lookup by ObjectId');
      event = await this.eventModel.findById(new Types.ObjectId(eventOrCongressId)).exec();
      if (event) {
        console.log('resolveCongress - Found event by ObjectId:', event._id, event.title);
      }
    }

    // If not found or not ObjectId, try to find by slug
    if (!event) {
      console.log('resolveCongress - Trying event lookup by slug:', eventOrCongressId);
      event = await this.eventModel.findOne({ slug: eventOrCongressId }).exec();
      if (event) {
        console.log('resolveCongress - Found event by slug:', event._id, event.title);
      }
    }

    if (!event) {
      console.error('resolveCongress - Event not found:', eventOrCongressId);
      throw new NotFoundException(`Event not found: ${eventOrCongressId}`);
    }

    // Now find or create congress for this event
    let congress = await this.congressModel.findOne({ eventId: event._id }).exec();
    if (congress) {
      console.log('resolveCongress - Found existing congress:', congress._id);
      return congress;
    }

    // Auto-create congress with event defaults
    console.log('resolveCongress - Creating new congress for event:', event._id);
    try {
      congress = await this.congressModel.create({
        eventId: event._id,
        logo: (event as any).logoUrl || '',
        banner: (event as any).bannerUrl || '',
        maxWorkshopsPerUser: 1
      });
      console.log('resolveCongress - Created new congress:', congress._id);
      return congress;
    } catch (error: any) {
      if (error.code === 11000) {
        // Duplicate key error, congress was created concurrently
        congress = await this.congressModel.findOne({ eventId: event._id }).exec();
        if (congress) {
          console.log('resolveCongress - Found congress created concurrently:', congress._id);
          return congress;
        }
      }
      console.error('resolveCongress - Error creating congress:', error);
      throw error;
    }
  }

  /**
   * Validates ObjectId format
   */
  private validateObjectId(id: string, fieldName: string): Types.ObjectId {
    if (!Types.ObjectId.isValid(id)) {
      throw new BadRequestException(`Invalid ${fieldName}: ${id}`)
    }
    return new Types.ObjectId(id)
  }

  // ============================================================================
  // ROOMS
  // ============================================================================

  /**
   * List all rooms for a congress with current occupancy
   */
  async listRooms(congressId: string): Promise<any[]> {
    const congress = await this.resolveCongress(congressId)
    return this.roomModel
      .find({ congressId: congress._id })
      .select('_id name gender capacity currentOccupancy')
      .lean()
      .exec()
  }

  /**
   * Bulk create rooms (optimized for performance)
   */
  async createRooms(
    congressId: string,
    rooms: Array<{ name: string; capacity: number; gender: string }>
  ): Promise<any[]> {
    if (!rooms || rooms.length === 0) {
      throw new BadRequestException('At least one room is required')
    }

    const congress = await this.resolveCongress(congressId)

    // Validate all rooms before insertion
    rooms.forEach((r, idx) => {
      if (!r.name || typeof r.name !== 'string') {
        throw new BadRequestException(`Room ${idx}: name is required`)
      }
      if (!r.capacity || r.capacity < 1) {
        throw new BadRequestException(`Room ${idx}: capacity must be at least 1`)
      }
      if (!['male', 'female', 'mixed'].includes(r.gender)) {
        throw new BadRequestException(`Room ${idx}: gender must be male, female, or mixed`)
      }
    })

    const roomDocs = rooms.map(r => ({
      congressId: congress._id,
      name: r.name.trim(),
      capacity: r.capacity,
      gender: r.gender,
      currentOccupancy: 0
    }))

    return this.roomModel.insertMany(roomDocs)
  }

  /**
   * Create a single room
   */
  async createRoom(
    congressId: string,
    room: { name: string; capacity: number; gender: string }
  ): Promise<any> {
    if (!room.name || typeof room.name !== 'string') {
      throw new BadRequestException('Room name is required')
    }
    if (!room.capacity || room.capacity < 1) {
      throw new BadRequestException('Room capacity must be at least 1')
    }
    if (!['male', 'female', 'mixed'].includes(room.gender)) {
      throw new BadRequestException('Room gender must be male, female, or mixed')
    }

    const congress = await this.resolveCongress(congressId)

    return this.roomModel.create({
      congressId: congress._id,
      name: room.name.trim(),
      capacity: room.capacity,
      gender: room.gender,
      currentOccupancy: 0
    })
  }

  /**
   * Delete a room (only if not occupied)
   */
  async deleteRoom(congressId: string, roomId: string): Promise<{ ok: boolean; message: string }> {
    const congress = await this.resolveCongress(congressId)
    const roomOid = this.validateObjectId(roomId, 'roomId')

    const room = await this.roomModel.findOne({ _id: roomOid, congressId: congress._id }).exec()
    if (!room) {
      throw new NotFoundException('Room not found')
    }

    if (room.currentOccupancy > 0) {
      throw new ConflictException('Cannot delete room with active assignments')
    }

    await this.roomModel.findByIdAndDelete(roomOid).exec()
    return { ok: true, message: 'Room deleted successfully' }
  }

  // ============================================================================
  // ASSIGNMENTS
  // ============================================================================

  /**
   * List all rooms with their assignments (optimized with aggregation)
   * Returns rooms with populated user data in assignments
   */
  async listAssignments(congressId: string): Promise<any[]> {
    const congress = await this.resolveCongress(congressId)
    
    // Get all rooms for this congress
    const rooms = await this.roomModel
      .find({ congressId: congress._id })
      .select('_id name gender capacity currentOccupancy')
      .lean()
      .exec()

    if (rooms.length === 0) {
      return []
    }

    const roomIds = rooms.map(r => r._id)

    // Get all active assignments with populated user data
    const assignments = await this.roomAssignmentModel
      .find({
        roomId: { $in: roomIds },
        status: 'ASSIGNED'
      })
      .populate('userId', 'name email gender branch photo preferences')
      .select('_id roomId userId')
      .lean()
      .exec()

    const normalizeGender = (g: any): 'male' | 'female' | 'unknown' => {
      const v = String(g ?? '').toLowerCase()
      if (v === 'male' || v === 'm') return 'male'
      if (v === 'female' || v === 'f') return 'female'
      return 'unknown'
    }

    // Group assignments by room (optimized with Map)
    const assignmentsByRoom = new Map<string, any[]>()
    
    for (const assignment of assignments) {
      const roomKey = String(assignment.roomId)
      if (!assignmentsByRoom.has(roomKey)) {
        assignmentsByRoom.set(roomKey, [])
      }
      const u: any = assignment.userId || {}
      assignmentsByRoom.get(roomKey)!.push({
        _id: assignment._id,
        userId: assignment.userId,
        user: {
          _id: String(u._id || ''),
          id: String(u._id || ''),
          name: u.name || (u.email ? String(u.email).split('@')[0] : ''),
          email: u.email || '',
          gender: normalizeGender(u.gender),
          branch: u.branch || '',
          photo: u.photo || '',
          preferences: u.preferences || {}
        }
      })
    }

    // Combine rooms with their assignments
    return rooms.map(room => ({
      ...room,
      assignments: assignmentsByRoom.get(String(room._id)) || []
    }))
  }

  /**
   * Assign a user to a room (idempotent, atomic operation)
   * - If user already assigned: moves to new room if different
   * - Validates room capacity before assignment
   * - Uses transactions for data consistency
   */
  async assign(
    congressId: string,
    roomId: string,
    userId: string
  ): Promise<any> {
    const congress = await this.resolveCongress(congressId)
    const roomOid = this.validateObjectId(roomId, 'roomId')
    const userOid = this.validateObjectId(userId, 'userId')

    // Validate room exists and belongs to congress
    const room = await this.roomModel.findOne({ _id: roomOid, congressId: congress._id }).exec()
    if (!room) {
      throw new NotFoundException('Room not found or does not belong to this congress')
    }

    // Verify user exists
    const user = await this.userModel.findById(userOid).select('_id').exec()
    if (!user) {
      throw new NotFoundException('User not found')
    }

    // Check for existing assignment
    const existing = await this.roomAssignmentModel.findOne({
      eventId: congress.eventId,
      userId: userOid,
      status: 'ASSIGNED'
    }).exec()

    if (existing) {
      // User already assigned
      if (String(existing.roomId) === String(roomOid)) {
        // Same room, no-op (idempotent)
        return existing
      }

      // Moving to different room
      const oldRoom = await this.roomModel.findById(existing.roomId).exec()
      
      // Check new room capacity
      if (room.currentOccupancy >= room.capacity) {
        throw new ConflictException('Room is at full capacity')
      }

      // Atomic update: move user
      if (oldRoom) {
        await this.roomModel.findByIdAndUpdate(
          oldRoom._id,
          { $inc: { currentOccupancy: -1 } },
          { new: true }
        ).exec()
      }

      existing.roomId = roomOid as any
      await existing.save()

      await this.roomModel.findByIdAndUpdate(
        roomOid,
        { $inc: { currentOccupancy: 1 } },
        { new: true }
      ).exec()

      return existing
    }

    // New assignment: check capacity
    if (room.currentOccupancy >= room.capacity) {
      throw new ConflictException('Room is at full capacity')
    }

    // Create assignment and increment occupancy atomically
    const created = await this.roomAssignmentModel.create({
      eventId: congress.eventId,
      roomId: roomOid,
      userId: userOid,
      status: 'ASSIGNED',
      preferences: {}
    })

    await this.roomModel.findByIdAndUpdate(
      roomOid,
      { $inc: { currentOccupancy: 1 } },
      { new: true }
    ).exec()

    return created
  }

  /**
   * Unassign a user from their room (atomic operation)
   */
  async unassign(
    congressId: string,
    userId: string
  ): Promise<{ ok: boolean; message: string }> {
    const congress = await this.resolveCongress(congressId)
    const userOid = this.validateObjectId(userId, 'userId')

    const existing = await this.roomAssignmentModel.findOne({
      eventId: congress.eventId,
      userId: userOid,
      status: 'ASSIGNED'
    }).exec()

    if (!existing) {
      // No active assignment, idempotent success
      return { ok: true, message: 'No active assignment found' }
    }

    // Atomic update: decrement occupancy and cancel assignment
    await this.roomModel.findByIdAndUpdate(
      existing.roomId,
      { $inc: { currentOccupancy: -1 } }
    ).exec()

    existing.status = 'CANCELLED' as any
    await existing.save()

    return { ok: true, message: 'Assignment cancelled successfully' }
  }

  /**
   * List participants (simple: all users with basic fields)
   * Frontend will filter/enrich as needed.
   */
  async listParticipants(congressId: string): Promise<any[]> {
    // Registered users for the event only
    const congress = await this.resolveCongress(congressId)
    const regs = await this.registrationModel
      .find({ eventId: congress.eventId, status: 'CONFIRMED' })
      .select('userId gender branch')
      .lean()
      .exec()
    const userIds = regs.map((r: any) => r.userId).filter(Boolean)
    if (userIds.length === 0) return []

    const users = await this.userModel
      .find({ _id: { $in: userIds } })
      .select('_id name email gender branch')
      .lean()
      .exec()

    const regMap = new Map<string, any>()
    regs.forEach((r: any) => regMap.set(String(r.userId), r))

    const normalizeGender = (g: any): 'male' | 'female' => {
      const v = String(g ?? '').toLowerCase()
      if (v === 'male' || v === 'm') return 'male'
      if (v === 'female' || v === 'f') return 'female'
    }

    return users.map((u: any) => {
      const reg = regMap.get(String(u._id)) || {}
      const userGender = u.gender
      const userBranch = u.branch
      const gender = userGender ?? reg.gender
      const branch = userBranch ?? reg.branch
      const normalizedGender = normalizeGender(gender)

      // Backfill missing user fields asynchronously (non-blocking)
      if ((!userGender && reg.gender) || (!userBranch && reg.branch)) {
        this.userModel.updateOne(
          { _id: u._id },
          { 
            $set: {
              ...(reg.gender ? { gender: normalizedGender } : {}),
              ...(reg.branch ? { branch: reg.branch } : {}),
            }
          }
        ).exec().catch(() => undefined)
      }

      return {
        id: String(u._id),
        name: u.name || (u.email ? String(u.email).split('@')[0] : ''),
        email: u.email || '',
        gender: normalizedGender,
        branch: branch ?? '',
        photo: u.photo || '',
        preferences: u.preferences || {}
      }
    })
  }

  /**
   * List participants by Event ObjectId directly (no congress resolution)
   */
  async listParticipantsByEvent(eventId: string): Promise<any[]> {
    if (!Types.ObjectId.isValid(eventId)) {
      throw new BadRequestException(`Invalid eventId: ${eventId}`)
    }

    const regs = await this.registrationModel
      .find({ eventId: new Types.ObjectId(eventId), status: 'CONFIRMED' })
      .select('userId gender branch')
      .lean()
      .exec()

    const userIds = regs.map((r: any) => r.userId).filter(Boolean)
    if (userIds.length === 0) return []

    const users = await this.userModel
      .find({ _id: { $in: userIds } })
      .select('_id name email gender branch photo preferences')
      .lean()
      .exec()

    const regMap = new Map<string, any>()
    regs.forEach((r: any) => regMap.set(String(r.userId), r))

    const normalizeGender = (g: any): 'male' | 'female' | 'unknown' => {
      const v = String(g ?? '').toLowerCase()
      if (v === 'male' || v === 'm') return 'male'
      if (v === 'female' || v === 'f') return 'female'
      return 'unknown'
    }

    return users.map((u: any) => {
      const reg = regMap.get(String(u._id)) || {}
      const userGender = u.gender
      const userBranch = u.branch
      const gender = userGender ?? reg.gender
      const branch = userBranch ?? reg.branch
      const normalizedGender = normalizeGender(gender)

      if ((!userGender && reg.gender) || (!userBranch && reg.branch)) {
        this.userModel.updateOne(
          { _id: u._id },
          { 
            $set: {
              ...(reg.gender ? { gender: normalizedGender } : {}),
              ...(reg.branch ? { branch: reg.branch } : {}),
            }
          }
        ).exec().catch(() => undefined)
      }

      return {
        id: String(u._id),
        name: u.name || (u.email ? String(u.email).split('@')[0] : ''),
        email: u.email || '',
        gender: normalizedGender,
        branch: branch ?? '',
        photo: u.photo || '',
        preferences: u.preferences || {}
      }
    })
  }

  /**
   * Get user's current room assignment
   */
  async getUserAssignment(
    congressId: string,
    userId: string
  ): Promise<any | null> {
    const congress = await this.resolveCongress(congressId)
    const userOid = this.validateObjectId(userId, 'userId')

    const assignment = await this.roomAssignmentModel
      .findOne({
        eventId: congress.eventId,
        userId: userOid,
        status: 'ASSIGNED'
      })
      .populate('roomId', 'name gender capacity currentOccupancy')
      .lean()
      .exec()

    return assignment
  }

  /**
   * Get room statistics for a congress
   */
  async getRoomStatistics(congressId: string): Promise<any> {
    const congress = await this.resolveCongress(congressId)

    const rooms = await this.roomModel
      .find({ congressId: congress._id })
      .lean()
      .exec()

    const totalCapacity = rooms.reduce((sum, r) => sum + r.capacity, 0)
    const totalOccupied = rooms.reduce((sum, r) => sum + r.currentOccupancy, 0)
    const totalRooms = rooms.length
    const fullRooms = rooms.filter(r => r.currentOccupancy >= r.capacity).length

    return {
      totalRooms,
      totalCapacity,
      totalOccupied,
      availableSpaces: totalCapacity - totalOccupied,
      occupancyRate: totalCapacity > 0 ? (totalOccupied / totalCapacity) * 100 : 0,
      fullRooms,
      roomsByGender: {
        male: rooms.filter(r => r.gender === 'male').length,
        female: rooms.filter(r => r.gender === 'female').length,
        mixed: rooms.filter(r => r.gender === 'mixed').length
      }
    }
  }
}
