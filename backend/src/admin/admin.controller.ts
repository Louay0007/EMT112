import { Controller, Get, Post, Put, Delete, Param, Body, UseGuards, HttpCode, HttpStatus, Query } from '@nestjs/common';
import { AdminService } from './admin.service';
import { AdminCreateUserDto, AdminUpdateUserDto } from './dto/admin-user.dto';
import { AdminCreateEventDto, AdminUpdateEventDto } from './dto/admin-event.dto';
import { AnalyticsEventFilterDto } from './dto/admin-analytics.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';

@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
@Controller('admin')
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  // --- Users ---
  @Get('users') getAllUsers() { return this.adminService.getAllUsers(); }
  @Post('users') createUser(@Body() dto: AdminCreateUserDto) { return this.adminService.createUser(dto); }
  @Put('users/:id') updateUser(@Param('id') id: string, @Body() dto: AdminUpdateUserDto) { return this.adminService.updateUser(id, dto); }
  @Delete('users/:id') deleteUser(@Param('id') id: string) { return this.adminService.deleteUser(id); }

  // --- Events ---
  @Get('events') getAllEvents() { return this.adminService.getAllEvents(); }
  @Post('events') createEvent(@Body() dto: AdminCreateEventDto) { return this.adminService.createEvent(dto); }
  @Put('events/:id') updateEvent(@Param('id') id: string, @Body() dto: AdminUpdateEventDto) { return this.adminService.updateEvent(id, dto); }
  @Delete('events/:id') deleteEvent(@Param('id') id: string) { return this.adminService.deleteEvent(id); }
  @Post('events/:id/confirm') confirmEvent(@Param('id') id: string) { return this.adminService.confirmEvent(id); }

  // --- Organizers & Speakers ---
  @Get('organizers') getAllOrganizers() { return this.adminService.getAllOrganizers(); }
  @Get('speakers') getAllSpeakers() { return this.adminService.getAllSpeakers(); }

  // Analytics endpoints moved to AdminAnalyticsController
}
