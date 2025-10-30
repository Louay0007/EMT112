import { Controller, Post, Get, Param, Body, UseGuards, Req, Patch, Delete, BadRequestException } from '@nestjs/common';
import { WorkshopsService } from './workshops.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CreateWorkshopDto } from './dto/create-workshop.dto';
import { UpdateWorkshopDto } from './dto/update-workshop.dto';
import { UpdateCongressSettingsDto } from './dto/update-congress-settings.dto';
import { Types } from 'mongoose';

@Controller('congress/:congressId/workshops')
@UseGuards(JwtAuthGuard)
export class WorkshopsController {
  constructor(private readonly workshopsService: WorkshopsService) {}

  // Organizer: Update congress settings
  @Patch('settings')
  async updateCongressSettings(
    @Param('congressId') congressId: string,
    @Body() data: UpdateCongressSettingsDto,
  ) {
    return this.workshopsService.updateCongressSettings(congressId, data);
  }

  // Organizer: Create workshop
  @Post()
  async createWorkshop(
    @Param('congressId') congressId: string,
    @Body() data: CreateWorkshopDto,
  ) {
    return this.workshopsService.createWorkshop(congressId, data);
  }

  // Organizer/Attendee: Get all workshops
  @Get()
  async getWorkshops(@Param('congressId') congressId: string) {
    return this.workshopsService.getWorkshops(congressId);
  }

  // Get single workshop
  @Get(':workshopId')
  async getWorkshop(
    @Param('congressId') congressId: string,
    @Param('workshopId') workshopId: string,
  ) {
    if (!Types.ObjectId.isValid(workshopId)) {
      throw new BadRequestException('Invalid workshopId');
    }
    return this.workshopsService.getWorkshopDetails(workshopId);
  }

  // Update workshop
  @Patch(':workshopId')
  async updateWorkshop(
    @Param('congressId') congressId: string,
    @Param('workshopId') workshopId: string,
    @Body() data: UpdateWorkshopDto,
  ) {
    return this.workshopsService.updateWorkshop(workshopId, data);
  }

  // Delete workshop
  @Delete(':workshopId')
  async deleteWorkshop(
    @Param('congressId') congressId: string,
    @Param('workshopId') workshopId: string,
  ) {
    if (!Types.ObjectId.isValid(workshopId)) {
      throw new BadRequestException('Invalid workshopId');
    }
    return this.workshopsService.deleteWorkshop(workshopId);
  }

  // Attendee: Enroll in a workshop
  @Post(':workshopId/enroll')
  async enroll(
    @Param('congressId') congressId: string,
    @Param('workshopId') workshopId: string,
    @Req() req: any,
  ) {
    return this.workshopsService.enrollInWorkshop(congressId, workshopId, req.user.id);
  }

  // Organizer: Close workshop
  @Post(':workshopId/close')
  async closeWorkshop(@Param('workshopId') workshopId: string) {
    return this.workshopsService.updateWorkshopCapacity(workshopId);
  }

  // Enrollment list for a workshop
  @Get(':workshopId/enrollments')
  async getWorkshopEnrollments(
    @Param('workshopId') workshopId: string,
  ) {
    if (!Types.ObjectId.isValid(workshopId)) {
      throw new BadRequestException('Invalid workshopId');
    }
    return this.workshopsService.getWorkshopEnrollments(workshopId);
  }
}

















