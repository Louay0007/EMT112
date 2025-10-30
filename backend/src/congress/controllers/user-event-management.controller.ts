import { Controller, Get, Post, Delete, Param, Body, UseGuards, Req, HttpCode, HttpStatus } from '@nestjs/common';
import { UserEventManagementService } from '../services/user-event-management.service';
import { CreateWorkshopSelectionDto } from '../dto/user-workshop-selection.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../../common/enums/user-role.enum';

@Controller('public/events/:eventId')
@UseGuards(JwtAuthGuard)
export class UserEventManagementController {
  constructor(
    private readonly userEventManagementService: UserEventManagementService
  ) {}

  // Workshop Selection Endpoints
  @Get('workshops')
  async getAvailableWorkshops(@Param('eventId') eventId: string, @Req() req: any) {
    return this.userEventManagementService.getAvailableWorkshops(eventId, req.user.id);
  }

  @Post('workshops/:workshopId/select')
  @HttpCode(HttpStatus.CREATED)
  async selectWorkshop(
    @Param('eventId') eventId: string,
    @Param('workshopId') workshopId: string,
    @Body() createDto: CreateWorkshopSelectionDto,
    @Req() req: any
  ) {
    return this.userEventManagementService.selectWorkshop(eventId, req.user.id, createDto, workshopId);
  }

  @Post('workshops/submit-rankings')
  @HttpCode(HttpStatus.OK)
  async submitPrioritySelections(
    @Param('eventId') eventId: string,
    @Body() rankings: { workshopId: string; priority: number; notes?: string }[],
    @Req() req: any
  ) {
    return this.userEventManagementService.submitPrioritySelections(eventId, req.user.id, rankings);
  }

  @Get('my-workshops')
  async getMyWorkshops(@Param('eventId') eventId: string, @Req() req: any) {
    return this.userEventManagementService.getUserWorkshops(eventId, req.user.id);
  }

  @Delete('workshops/:workshopId/select')
  @HttpCode(HttpStatus.NO_CONTENT)
  async cancelWorkshopSelection(
    @Param('eventId') eventId: string,
    @Param('workshopId') workshopId: string,
    @Req() req: any
  ) {
    await this.userEventManagementService.cancelWorkshopSelection(eventId, req.user.id, workshopId);
  }

  // Room Assignment Endpoints
  @Get('my-room')
  async getMyRoom(@Param('eventId') eventId: string, @Req() req: any) {
    return this.userEventManagementService.getUserRoom(eventId, req.user.id);
  }

  @Post('my-room/checkin')
  @HttpCode(HttpStatus.OK)
  async checkInToRoom(@Param('eventId') eventId: string, @Req() req: any) {
    return this.userEventManagementService.checkInToRoom(eventId, req.user.id);
  }

  // Dashboard endpoint that combines all user data
  @Get('admin/workshop-selections')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.ORGANIZER)
  async getAllWorkshopSelections(@Param('eventId') eventId: string, @Req() req: any) {
    // Verify event ownership or organizer role for this event if needed
    return this.userEventManagementService.getAllUserWorkshopSelections(eventId, req.user.id);
  }

  @Get('dashboard')
  async getUserDashboard(@Param('eventId') eventId: string, @Req() req: any) {
    const [workshopsResponse, myWorkshops, myRoom] = await Promise.all([
      this.userEventManagementService.getAvailableWorkshops(eventId, req.user.id),
      this.userEventManagementService.getUserWorkshops(eventId, req.user.id),
      this.userEventManagementService.getUserRoom(eventId, req.user.id)
    ]);

    const availableWorkshops = workshopsResponse.availableWorkshops || [];
    const maxWorkshopsPerUser = workshopsResponse.maxWorkshopsPerUser || 1;
    const currentSelectionsCount = workshopsResponse.currentSelectionsCount || 0;

    return {
      availableWorkshops,
      maxWorkshopsPerUser,
      currentSelectionsCount,
      myWorkshops,
      myRoom,
      summary: {
        totalWorkshops: availableWorkshops.length,
        selectedWorkshops: myWorkshops.filter(w => w.status === 'SELECTED' || w.status === 'CONFIRMED' || w.status === 'PENDING_PRIORITY').length,
        hasRoomAssignment: !!myRoom,
        roomStatus: myRoom?.status || null
      }
    };
  }
}
