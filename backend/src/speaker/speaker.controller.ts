import { Controller, Get, Patch, Post, Body, UseGuards, Req, Param } from '@nestjs/common';
import { SpeakerService } from './speaker.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';
import { UpdateSpeakerProfileDto } from './dto/speaker-profile.dto';
import { ValidationPipe } from '@nestjs/common';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.SPEAKER)
@Controller('speaker')
export class SpeakerController {
  constructor(private readonly speakerService: SpeakerService) {}

  @Get('profile')
  getProfile(@Req() req: any) {
    return this.speakerService.getProfile(req.user.id);
  }

  @Get('profile/public/:id')
  getPublicProfile(@Param('id') id: string) {
    return this.speakerService.getProfile(id);
  }

  @Patch('profile')
  updateProfile(@Req() req: any, @Body(new ValidationPipe({ whitelist: true, transform: true })) data: UpdateSpeakerProfileDto) {
    return this.speakerService.updateProfile(req.user.id, data);
  }

  @Post('profile/upload-photo')
  uploadPhoto(@Req() req: any, @Body('photoUrl') photoUrl: string) {
    return this.speakerService.updateProfile(req.user.id, { photo: photoUrl });
  }

  // --- Speaker Requests ---
  @Get('requests')
  getRequests(@Req() req: any) {
    return this.speakerService.getRequests(req.user.id);
  }

  @Post('requests/:id/accept')
  acceptRequest(@Param('id') id: string, @Req() req: any) {
    return this.speakerService.acceptRequest(id, req.user.id);
  }

  @Post('requests/:id/reject')
  rejectRequest(@Param('id') id: string, @Req() req: any) {
    return this.speakerService.rejectRequest(id, req.user.id);
  }

  // Temporary fix endpoint - remove after fixing data inconsistency
  @Post('requests/:id/fix-status')
  fixRequestStatus(@Param('id') id: string, @Body('status') status: string, @Req() req: any) {
    return this.speakerService.fixRequestStatus(id, status);
  }

  // --- Speaker Events ---
  @Get('events')
  getEvents(@Req() req: any) {
    return this.speakerService.getSpeakerEvents(req.user.id);
  }

  // --- Speaker Analytics ---
  @Get('analytics')
  getAnalytics(@Req() req: any) {
    return this.speakerService.getSpeakerAnalytics(req.user.id);
  }

  @Get('dashboard/stats')
  getDashboardStats(@Req() req: any) {
    return this.speakerService.getSpeakerDashboardStats(req.user.id);
  }
}
