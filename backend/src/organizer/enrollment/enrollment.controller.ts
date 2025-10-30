import { Controller, Post, Get, Body, Param, UseGuards, Req } from '@nestjs/common';
import { EnrollmentService } from './enrollment.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../../common/enums/user-role.enum';

@Controller('organizer/events/:eventId/enrollment')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ORGANIZER)
export class EnrollmentController {
  constructor(private readonly enrollmentService: EnrollmentService) {}

  // Organizer: Create/update enrollment form
  @Post('form')
  async upsertForm(
    @Param('eventId') eventId: string,
    @Body('fields') fields: any[],
    @Body('paymentMethods') paymentMethods: any[],
    @Body('enabled') enabled: boolean,
    @Req() req: any
  ) {
    return this.enrollmentService.createEnrollmentForm(eventId, { fields, paymentMethods, enabled });
  }

  @Post('toggle')
  async toggleEnabled(
    @Param('eventId') eventId: string,
    @Body('enabled') enabled: boolean,
  ) {
    return this.enrollmentService.setEnrollmentEnabled(eventId, enabled);
  }

  // Organizer: Get enrollment form
  @Get('form')
  async getForm(
    @Param('eventId') eventId: string,
    @Req() req: any
  ) {
    return this.enrollmentService.getEnrollmentForm(eventId);
  }

  // Organizer: Get all submissions
  @Get('submissions')
  async getSubmissions(
    @Param('eventId') eventId: string,
    @Req() req: any
  ) {
    return this.enrollmentService.getEnrollmentSubmissions(eventId);
  }

  // Organizer: Get submission statistics
  @Get('stats')
  async getSubmissionStats(
    @Param('eventId') eventId: string,
    @Req() req: any
  ) {
    return this.enrollmentService.getEnrollmentStats(eventId);
  }
}
