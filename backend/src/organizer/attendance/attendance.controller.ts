import { Controller, Post, Get, Param, Body, UseGuards, Req } from '@nestjs/common';
import { AttendanceService } from './attendance.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../../common/enums/user-role.enum';

@Controller('organizer/events/:eventId/attendance')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ORGANIZER)
export class AttendanceController {
  constructor(private readonly attendanceService: AttendanceService) {}

  // Check-in an attendee
  @Post('check-in/:userId')
  async checkIn(
    @Param('eventId') eventId: string,
    @Param('userId') userId: string,
    @Body('method') method: string,
    @Req() req: any
  ) {
    return this.attendanceService.checkIn(eventId, userId, method);
  }

  // Check-out an attendee
  @Post('check-out/:userId')
  async checkOut(
    @Param('eventId') eventId: string,
    @Param('userId') userId: string,
    @Req() req: any
  ) {
    return this.attendanceService.checkOut(eventId, userId);
  }

  // Get all attendance records for an event
  @Get()
  async getAttendance(
    @Param('eventId') eventId: string,
    @Req() req: any
  ) {
    return this.attendanceService.getAttendanceRecords(eventId);
  }

  // Get attendance statistics
  @Get('stats')
  async getAttendanceStats(
    @Param('eventId') eventId: string,
    @Req() req: any
  ) {
    return this.attendanceService.getAttendanceStats(eventId);
  }

  // Bulk check-in multiple attendees
  @Post('bulk-check-in')
  async bulkCheckIn(
    @Param('eventId') eventId: string,
    @Body('userIds') userIds: string[],
    @Body('method') method: string,
    @Req() req: any
  ) {
    // For now, just check in each user individually
    const results = [];
    for (const userId of userIds) {
      try {
        const result = await this.attendanceService.checkIn(eventId, userId, method);
        results.push(result);
      } catch (error) {
        results.push({ error: error.message, userId });
      }
    }
    return results;
  }

  // QR Code Check-in endpoint
  @Post('qr-checkin')
  async qrCheckIn(
    @Param('eventId') eventId: string,
    @Body('qrCode') qrCode: string,
    @Req() req: any
  ) {
    return this.attendanceService.qrCheckIn(eventId, qrCode);
  }
}
