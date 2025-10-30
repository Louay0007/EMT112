import { Controller, Post, Get, Patch, Param, Body, UseGuards, Req } from '@nestjs/common';
import { RegistrationService } from './registration.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { RolesGuard } from '../common/guards/roles.guard';
import { UserRole } from '../common/enums/user-role.enum';

@Controller('organizer/events/:eventId/registrations')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ORGANIZER)
export class RegistrationController {
  constructor(private readonly registrationService: RegistrationService) {}

  /**
   * Accept a registration and generate QR code
   */
  @Patch(':registrationId/accept')
  async acceptRegistration(
    @Param('eventId') eventId: string,
    @Param('registrationId') registrationId: string,
    @Req() req: any
  ) {
    return this.registrationService.acceptRegistration(registrationId);
  }

  /**
   * Reject a registration
   */
  @Patch(':registrationId/reject')
  async rejectRegistration(
    @Param('eventId') eventId: string,
    @Param('registrationId') registrationId: string,
    @Req() req: any
  ) {
    return this.registrationService.rejectRegistration(registrationId);
  }

  /**
   * Get all registrations for an event
   */
  @Get()
  async getEventRegistrations(
    @Param('eventId') eventId: string,
    @Req() req: any
  ) {
    return this.registrationService.getEventRegistrations(eventId);
  }

  /**
   * Get registration statistics for an event
   */
  @Get('stats')
  async getRegistrationStats(
    @Param('eventId') eventId: string,
    @Req() req: any
  ) {
    return this.registrationService.getRegistrationStats(eventId);
  }

  /**
   * Resend QR code email
   */
  @Post(':registrationId/resend-qr')
  async resendQrCodeEmail(
    @Param('eventId') eventId: string,
    @Param('registrationId') registrationId: string,
    @Req() req: any
  ) {
    await this.registrationService.resendQrCodeEmail(registrationId);
    return { message: 'QR code email sent successfully' };
  }

  /**
   * Validate QR checkin code (for testing purposes)
   */
  @Post('validate-qr')
  async validateQrCode(
    @Param('eventId') eventId: string,
    @Body('qrCode') qrCode: string,
    @Req() req: any
  ) {
    return this.registrationService.validateQrCheckinCode(qrCode);
  }
}
