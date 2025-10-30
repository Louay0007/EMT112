import { Controller, Post, Get, Patch, Param, Body, UseGuards } from '@nestjs/common';
import { CustomRegService } from './customreg.service';
import { OrganizerRegistrationDto, SpeakerRegistrationDto } from './dto/registration.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';

@Controller('registration')
export class CustomRegController {
  constructor(private readonly regService: CustomRegService) {}

  @Post('organizer')
  registerOrganizer(@Body() dto: OrganizerRegistrationDto) { return this.regService.registerOrganizer(dto); }
  @Post('speaker')
  registerSpeaker(@Body() dto: SpeakerRegistrationDto) { return this.regService.registerSpeaker(dto); }

  @Get('pending')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getPending() { return this.regService.getPending(); }

  @Get('all')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getAllRegistrations() { return this.regService.getAllRegistrations(); }

  @Get('organizer/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  getOrganizerRegistrationById(@Param('id') id: string) { 
    return this.regService.getOrganizerRegistrationById(id); 
  }

  @Patch('organizer/:id/accept')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  acceptOrganizer(@Param('id') id: string) { return this.regService.acceptOrganizer(id); }
  @Patch('organizer/:id/reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  rejectOrganizer(@Param('id') id: string) { return this.regService.rejectOrganizer(id); }
  @Patch('speaker/:id/accept')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  acceptSpeaker(@Param('id') id: string) { return this.regService.acceptSpeaker(id); }
  @Patch('speaker/:id/reject')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ADMIN)
  rejectSpeaker(@Param('id') id: string) { return this.regService.rejectSpeaker(id); }
}
