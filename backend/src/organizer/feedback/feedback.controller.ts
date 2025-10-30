import { Controller, Post, Get, Param, Body, UseGuards, Req } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { RolesGuard } from '../../common/guards/roles.guard';
import { UserRole } from '../../common/enums/user-role.enum';
import { FeedbackService } from './feedback.service';
import { CreateFeedbackDto } from './dto/feedback.dto';

@Controller('organizer/events/:eventId/feedback')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ORGANIZER)
export class FeedbackController {
  constructor(private readonly feedbackService: FeedbackService) {}

  @Post()
  async submitEventFeedback(
    @Param('eventId') eventId: string,
    @Body() dto: CreateFeedbackDto,
    @Req() req: any
  ) {
    return this.feedbackService.createFeedback({
      eventId,
      userId: req.user.id,
      ...dto
    });
  }

  @Get()
  async getEventFeedback(
    @Param('eventId') eventId: string,
    @Req() req: any
  ) {
    return this.feedbackService.getEventFeedback(eventId);
  }

  @Get('stats')
  async getFeedbackStats(
    @Param('eventId') eventId: string,
    @Req() req: any
  ) {
    return this.feedbackService.getFeedbackStats(eventId);
  }
}
