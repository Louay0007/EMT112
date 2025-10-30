import { Controller, Get, Post, Patch, Delete, Param, Body, UseGuards, Req, Query } from '@nestjs/common';
import { OrganizerService } from './organizer.service';
import { CollaboratorInvitationService } from './services/collaborator-invitation.service';
import { Types } from 'mongoose';
import { OrganizerCreateEventDto, OrganizerUpdateEventDto } from './dto/organizer-event.dto';
import { OrganizerUpdateProfileDto } from './dto/organizer-profile.dto';
import { OrganizerCheckInDto, OrganizerBulkCheckInDto } from './dto/checkin.dto';
import { CreateSpeakerRequestDto } from './dto/speaker-request.dto';
import { AnalyticsFilterDto } from './dto/organizer-analytics.dto';
import { InviteCollaboratorDto, InviteCollaboratorByEmailDto, RespondToInvitationDto } from './dto/collaborator-invitation.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ORGANIZER)
@Controller('organizer')
export class OrganizerController {
  constructor(
    private readonly organizerService: OrganizerService,
    private readonly collaboratorInvitationService: CollaboratorInvitationService,
  ) {}

  // --- Event Management ---
  @Post('events')
  createEvent(@Body() dto: OrganizerCreateEventDto, @Req() req: any) {
    return this.organizerService.createEvent(req.user.id, dto);
  }

  @Post('events/:id/confirm')
  confirmEvent(@Param('id') id: string, @Req() req: any) {
    return this.organizerService.publishEvent(id, req.user.id);
  }

  @Get('events')
  async getEvents(@Req() req: any) { 
    try {
      console.log('Organizer events request for user:', req.user?.id);
      return await this.organizerService.getOrganizerEvents(req.user.id); 
    } catch (error) {
      console.error('Error in getEvents controller:', error);
      throw error;
    }
  }

  @Get('events/:id')
  async getEventById(@Param('id') id: string, @Req() req: any) { 
    try {
      console.log('Organizer event by ID request:', id, 'for user:', req.user?.id);
      return await this.organizerService.getEventById(id, req.user.id); 
    } catch (error) {
      console.error('Error in getEventById controller:', error);
      throw error;
    }
  }

  @Patch('events/:id')
  updateEvent(@Param('id') id: string, @Body() dto: OrganizerUpdateEventDto, @Req() req: any) {
    return this.organizerService.updateEvent(id, req.user.id, dto);
  }

  @Patch('events/:id/complete')
  completeEvent(@Param('id') id: string, @Req() req: any) {
    return this.organizerService.completeEvent(id, req.user.id);
  }


  @Delete('events/:id')
  deleteEvent(@Param('id') id: string, @Req() req: any) {
    return this.organizerService.deleteEvent(id, req.user.id);
  }

  @Post('events/:id/request-speaker')
  requestSpeaker(@Param('id') eventId: string, @Body('speakerId') speakerId: string, @Req() req: any) { 
    return this.organizerService.requestSpeaker(eventId, req.user.id, speakerId); 
  }

  @Get('events/:id/registrations')
  getEventRegistrations(@Param('id') eventId: string, @Req() req: any) { 
    return this.organizerService.getEventRegistrations(eventId, req.user.id); 
  }

  @Patch('events/:id/registrations/:userId/status')
  updateRegistrationStatus(
    @Param('id') eventId: string, 
    @Param('userId') userId: string, 
    @Body() statusData: { status: string },
    @Req() req: any
  ) {
    return this.organizerService.updateRegistrationStatus(eventId, userId, statusData.status, req.user.id);
  }

  @Patch('events/:id/registrations/:userId/checkin')
  updateCheckInStatus(
    @Param('id') eventId: string, 
    @Param('userId') userId: string, 
    @Body() checkInData: { checkedIn: boolean; checkedInAt?: string | null },
    @Req() req: any
  ) {
    return this.organizerService.updateCheckInStatus(eventId, userId, checkInData, req.user.id);
  }

  @Patch('events/:id/enrollment/submissions/:userId/status')
  updateEnrollmentSubmissionStatus(
    @Param('id') eventId: string, 
    @Param('userId') userId: string, 
    @Body() statusData: { status: string },
    @Req() req: any
  ) {
    return this.organizerService.updateEnrollmentSubmissionStatus(eventId, userId, statusData.status, req.user.id);
  }

  @Post('events/:id/check-in/:userId')
  checkIn(@Param('id') eventId: string, @Param('userId') userId: string, @Req() req: any) { 
    return this.organizerService.checkInUser(eventId, req.user.id, userId); 
  }

  @Post('events/:id/bulk-check-in')
  bulkCheckIn(@Param('id') eventId: string, @Body() dto: OrganizerBulkCheckInDto, @Req() req: any) { 
    return this.organizerService.bulkCheckIn(eventId, req.user.id, dto.userIds); 
  }

  // --- Speaker Management ---
  // Enhanced Speaker Management Endpoints (must come before general routes)
  @Get('speakers/all')
  getAllSpeakers(@Req() req: any) { 
    return this.organizerService.getAllSpeakers(); 
  }

  @Get('speakers')
  getSpeakerRequests(@Req() req: any) { 
    return this.organizerService.getSpeakerRequests(req.user.id); 
  }
  
  @Get('speakers/:id')
  getSpeakerById(@Param('id') speakerId: string, @Req() req: any) { 
    return this.organizerService.getSpeakerRequests(req.user.id).then(requests => 
      requests.find(r => r.speakerId.toString() === speakerId)
    ); 
  }
  
  @Post('events/:id/request-speaker-detailed')
  requestSpeakerDetailed(
    @Param('id') eventId: string,
    @Body() dto: CreateSpeakerRequestDto,
    @Req() req: any
  ) { 
    return this.organizerService.requestSpeakerDetailed(eventId, req.user.id, dto); 
  }

  @Get('speakers/details/:id')
  getSpeakerDetails(@Param('id') speakerId: string, @Req() req: any) { 
    return this.organizerService.getSpeakerById(speakerId); 
  }

  // Note: Accept/Reject functionality is handled by the speaker, not the organizer
  // Organizers can only view the status of their requests

  @Delete('events/:eventId/speakers/:speakerId')
  removeSpeakerFromEvent(
    @Param('eventId') eventId: string, 
    @Param('speakerId') speakerId: string, 
    @Req() req: any
  ) { 
    return this.organizerService.removeSpeakerFromEvent(eventId, speakerId, req.user.id); 
  }

  @Get('events/:id/speakers')
  getEventSpeakers(@Param('id') eventId: string, @Req() req: any) { 
    return this.organizerService.getEventSpeakers(eventId, req.user.id); 
  }

  @Patch('events/:id/speakers')
  async updateEventSpeakers(
    @Param('id') eventId: string,
    @Body() data: { speakers: any[] },
    @Req() req: any
  ) {
    console.log('📝 Controller: updateEventSpeakers called with:', { eventId, speakers: data.speakers?.length });
    const result = await this.organizerService.updateEventSpeakers(eventId, req.user.id, data.speakers || []);
    return result; // Return the result from the service which includes the actual count
  }

  @Post('events/:eventId/posts')
  createEventPost(
    @Param('eventId') eventId: string,
    @Body() body: { content?: string; imageUrl: string; pinned?: boolean; visibility?: 'public' | 'organizers' | 'attendees' },
    @Req() req: any
  ) {
    return this.organizerService.createEventPost(eventId, req.user.id, body);
  }

  @Patch('events/:eventId/posts/:postId')
  updateEventPost(
    @Param('eventId') eventId: string,
    @Param('postId') postId: string,
    @Body() body: { content?: string; imageUrl?: string; pinned?: boolean; visibility?: 'public' | 'organizers' | 'attendees' },
    @Req() req: any
  ) {
    return this.organizerService.updateEventPost(eventId, postId, req.user.id, body);
  }

  @Delete('events/:eventId/posts/:postId')
  deleteEventPost(
    @Param('eventId') eventId: string,
    @Param('postId') postId: string,
    @Req() req: any
  ) {
    return this.organizerService.deleteEventPost(eventId, postId, req.user.id);
  }

  @Patch('events/:eventId/posts/:postId/pin')
  pinEventPost(
    @Param('eventId') eventId: string,
    @Param('postId') postId: string,
    @Body('pinned') pinned: boolean,
    @Req() req: any
  ) {
    return this.organizerService.pinEventPost(eventId, postId, req.user.id, pinned);
  }

  // Debug endpoint to check database
  @Get('debug/users')
  debugUsers(@Req() req: any) { 
    return this.organizerService.debugUsers(); 
  }

  // Debug endpoint to test speakers
  @Get('debug/speakers')
  debugSpeakers(@Req() req: any) { 
    return this.organizerService.getAllSpeakers(); 
  }

  // --- Collaborator Invitation Management ---
  /**
   * Invite collaborators to an event by their user IDs
   */
  @Post('events/:id/invite-collaborators')
  async inviteCollaborators(
    @Param('id') eventId: string,
    @Body() dto: InviteCollaboratorDto,
    @Req() req: any,
  ) {
    return this.collaboratorInvitationService.inviteCollaborators(
      eventId,
      req.user.id,
      dto,
    );
  }

  /**
   * Invite collaborators to an event by their email addresses
   */
  @Post('events/:id/invite-collaborators-by-email')
  async inviteCollaboratorsByEmail(
    @Param('id') eventId: string,
    @Body() dto: InviteCollaboratorByEmailDto,
    @Req() req: any,
  ) {
    return this.collaboratorInvitationService.inviteCollaboratorsByEmail(
      eventId,
      req.user.id,
      dto,
    );
  }

  /**
   * Get all pending invitations for the current organizer
   */
  @Get('invitations')
  async getMyInvitations(@Req() req: any) {
    return this.collaboratorInvitationService.getMyInvitations(req.user.id);
  }

  /**
   * Respond to a collaboration invitation (accept or reject)
   */
  @Post('invitations/:id/respond')
  async respondToInvitation(
    @Param('id') invitationId: string,
    @Body() dto: RespondToInvitationDto,
    @Req() req: any,
  ) {
    return this.collaboratorInvitationService.respondToInvitation(
      invitationId,
      req.user.id,
      dto.action,
    );
  }

  /**
   * Get all invitations for a specific event (for tracking)
   */
  @Get('events/:id/invitations')
  async getEventInvitations(
    @Param('id') eventId: string,
    @Req() req: any,
  ) {
    return this.collaboratorInvitationService.getEventInvitations(
      eventId,
      req.user.id,
    );
  }

  /**
   * Cancel a pending invitation
   */
  @Delete('invitations/:id')
  async cancelInvitation(
    @Param('id') invitationId: string,
    @Req() req: any,
  ) {
    return this.collaboratorInvitationService.cancelInvitation(
      invitationId,
      req.user.id,
    );
  }

  // --- Profile Management ---
  @Get('profile')
  getProfile(@Req() req: any) { 
    return this.organizerService.getOrganizerProfile(req.user.id); 
  }

  @Patch('profile')
  updateProfile(@Body() dto: OrganizerUpdateProfileDto, @Req() req: any) { 
    return this.organizerService.updateOrganizerProfile(req.user.id, dto); 
  }

  @Post('profile/upload-photo')
  uploadProfilePicture(@Body('photoUrl') photoUrl: string, @Req() req: any) { 
    return this.organizerService.updateOrganizerPhoto(req.user.id, photoUrl); 
  }

  // --- Dashboard Analytics ---
  @Get('dashboard')
  getDashboard(@Req() req: any) { 
    return this.organizerService.getOrganizerDashboard(req.user.id); 
  }

  @Get('dashboard/stats')
  getDashboardStats(@Req() req: any) { 
    return this.organizerService.getDashboardStats(req.user.id); 
  }

  @Get('dashboard/recent-events')
  getRecentEvents(@Req() req: any) { 
    return this.organizerService.getRecentEvents(req.user.id, 5); 
  }

  // --- Comprehensive Analytics ---
  @Get('analytics/overview')
  getAnalyticsOverview(@Req() req: any, @Query() filters: AnalyticsFilterDto) { 
    return this.organizerService.getAnalyticsOverview(req.user.id, filters); 
  }

  @Get('analytics/kpis')
  getAnalyticsKPIs(@Req() req: any, @Query() filters: AnalyticsFilterDto) { 
    return this.organizerService.getAnalyticsKPIs(req.user.id, filters); 
  }

  @Get('analytics/event-status-distribution')
  getEventStatusDistribution(@Req() req: any, @Query() filters: AnalyticsFilterDto) { 
    return this.organizerService.getEventStatusDistribution(req.user.id, filters); 
  }

  @Get('analytics/monthly-registration-trends')
  getMonthlyRegistrationTrends(@Req() req: any, @Query() filters: AnalyticsFilterDto) { 
    return this.organizerService.getMonthlyRegistrationTrends(req.user.id, filters); 
  }

}