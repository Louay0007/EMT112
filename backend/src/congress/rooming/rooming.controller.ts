import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common'
import { RoomingService } from './rooming.service'
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard'
import { OrganizerGuard } from './rooming.guard'

@Controller('congress/:congressId/rooming')
export class RoomingController {
  constructor(private readonly svc: RoomingService) {}

  @Get('rooms')
  async listRooms(@Param('congressId') id: string) {
    const rooms = await this.svc.listAssignments(id);
    return { rooms };
  }

  @Post('rooms')
  async createRooms(@Param('congressId') id: string, @Body() dto: any) {
    await this.svc.createRooms(id, dto.rooms || []);
    const rooms = await this.svc.listAssignments(id);
    return { rooms };
  }

  @Post('room')
  createRoom(@Param('congressId') id: string, @Body() dto: any) {
    return this.svc.createRoom(id, dto)
  }

  @Get('assignments')
  async listAssignments(@Param('congressId') id: string) {
    const rooms = await this.svc.listAssignments(id);
    return { rooms };
  }

  @Post('manual-assign')
  assign(@Param('congressId') id: string, @Body() dto: any) {
    return this.svc.assign(id, dto.roomId, dto.userId)
  }

  @Post('unassign')
  unassign(@Param('congressId') id: string, @Body() dto: any) {
    return this.svc.unassign(id, dto.userId)
  }

  @Get('unassigned')
  async unassigned(@Param('congressId') id: string) {
    // Minimal: users without active assignment in event
    // Query confirmed registrations minus assigned users
    // For simplicity, reuse assignments to compute exclusion
    const assignments = await this.svc.listAssignments(id)
    const assignedIds = new Set<string>()
    assignments.forEach((r: any) => (r.assignments || []).forEach((a: any) => assignedIds.add(String(a.user?._id || a.user?.id))))
    // Basic fallback: return empty set to avoid 404s; frontend enriches via participants
    return []
  }

  @Get('participants')
  listParticipants(@Param('congressId') id: string) {
    return this.svc.listParticipants(id)
  }

  @Get('participants-by-event/:eventId')
  listParticipantsByEvent(@Param('eventId') eventId: string) {
    return this.svc.listParticipants(eventId)
  }
}


