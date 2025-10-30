import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Registration, RegistrationDocument } from './schemas/registration.schema';
import { Event, EventDocument } from '../event/schemas/event.schema';
import { User, UserDocument } from '../user/schemas/user.schema';
import { QrCodeService } from '../common/services/qr-code.service';
import { EmailService } from '../notifications/email.service';

@Injectable()
export class RegistrationService {
  constructor(
    @InjectModel(Registration.name) private registrationModel: Model<RegistrationDocument>,
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private readonly qrCodeService: QrCodeService,
    private readonly emailService: EmailService,
  ) {}

  /**
   * Accept a registration and generate QR code
   */
  async acceptRegistration(registrationId: string): Promise<RegistrationDocument> {
    const registration = await this.registrationModel.findById(registrationId).exec();
    if (!registration) {
      throw new NotFoundException('Registration not found');
    }

    if (registration.status === 'CONFIRMED') {
      throw new BadRequestException('Registration is already confirmed');
    }

    // Generate unique QR checkin code
    const qrCheckinCode = this.qrCodeService.generateCheckinCode(
      registration.eventId.toString(),
      registration.userId.toString()
    );

    // Update registration with QR code and confirm status
    const updatedRegistration = await this.registrationModel.findByIdAndUpdate(
      registrationId,
      {
        status: 'CONFIRMED',
        qrCheckinCode,
        qrCodeGenerated: true,
        qrCodeGeneratedAt: new Date(),
      },
      { new: true }
    ).populate('userId', 'name email').populate('eventId', 'title date location').exec();

    // Send QR code email to user
    await this.sendQrCodeEmail(updatedRegistration);

    return updatedRegistration;
  }

  /**
   * Reject a registration
   */
  async rejectRegistration(registrationId: string): Promise<RegistrationDocument> {
    const registration = await this.registrationModel.findById(registrationId).exec();
    if (!registration) {
      throw new NotFoundException('Registration not found');
    }

    if (registration.status === 'CANCELLED') {
      throw new BadRequestException('Registration is already cancelled');
    }

    // Update registration status to cancelled
    const updatedRegistration = await this.registrationModel.findByIdAndUpdate(
      registrationId,
      {
        status: 'CANCELLED',
      },
      { new: true }
    ).populate('userId', 'name email').populate('eventId', 'title date location').exec();

    return updatedRegistration;
  }

  /**
   * Send QR code email to user
   */
  private async sendQrCodeEmail(registration: RegistrationDocument): Promise<void> {
    try {
      const user = registration.userId as any;
      const event = registration.eventId as any;

      // Generate QR code as buffer for email attachment
      const qrCodeBuffer = await this.qrCodeService.generateQrCodeBuffer(registration.qrCheckinCode);

      await this.emailService.sendQrCodeEmail({
        userEmail: user.email,
        userName: user.name,
        eventTitle: event.title,
        eventDate: event.date,
        eventLocation: event.location,
        qrCheckinCode: registration.qrCheckinCode,
        qrCodeBuffer,
      });

      // Update registration to mark email as sent
      await this.registrationModel.findByIdAndUpdate(
        registration._id,
        {
          qrCodeEmailSent: true,
          qrCodeEmailSentAt: new Date(),
        }
      ).exec();

    } catch (error) {
      console.error('Failed to send QR code email:', error);
      // Don't throw error to avoid breaking the registration acceptance flow
    }
  }

  /**
   * Get registration by QR checkin code
   */
  async getRegistrationByQrCode(qrCheckinCode: string): Promise<RegistrationDocument | null> {
    return this.registrationModel.findOne({ qrCheckinCode })
      .populate('userId', 'name email')
      .populate('eventId', 'title date location')
      .exec();
  }

  /**
   * Validate QR checkin code
   */
  async validateQrCheckinCode(qrCheckinCode: string): Promise<{ valid: boolean; registration?: RegistrationDocument; error?: string }> {
    // Validate code format and age
    if (!this.qrCodeService.validateCheckinCode(qrCheckinCode)) {
      return { valid: false, error: 'Invalid or expired QR code' };
    }

    // Find registration
    const registration = await this.getRegistrationByQrCode(qrCheckinCode);
    if (!registration) {
      return { valid: false, error: 'Registration not found' };
    }

    // Check if registration is confirmed
    if (registration.status !== 'CONFIRMED') {
      return { valid: false, error: 'Registration not confirmed' };
    }

    // Check if already checked in
    if (registration.checkedIn) {
      return { valid: false, error: 'Already checked in' };
    }

    return { valid: true, registration };
  }

  /**
   * Get all registrations for an event
   */
  async getEventRegistrations(eventId: string): Promise<RegistrationDocument[]> {
    return this.registrationModel.find({ eventId })
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .exec();
  }

  /**
   * Get registration statistics for an event
   */
  async getRegistrationStats(eventId: string): Promise<{
    total: number;
    confirmed: number;
    pending: number;
    cancelled: number;
    waitlisted: number;
    qrCodesGenerated: number;
    qrCodesEmailSent: number;
    checkedIn: number;
  }> {
    const stats = await this.registrationModel.aggregate([
      { $match: { eventId: new Types.ObjectId(eventId) } },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          confirmed: { $sum: { $cond: [{ $eq: ['$status', 'CONFIRMED'] }, 1, 0] } },
          pending: { $sum: { $cond: [{ $eq: ['$status', 'PENDING'] }, 1, 0] } },
          cancelled: { $sum: { $cond: [{ $eq: ['$status', 'CANCELLED'] }, 1, 0] } },
          waitlisted: { $sum: { $cond: [{ $eq: ['$status', 'WAITLISTED'] }, 1, 0] } },
          qrCodesGenerated: { $sum: { $cond: ['$qrCodeGenerated', 1, 0] } },
          qrCodesEmailSent: { $sum: { $cond: ['$qrCodeEmailSent', 1, 0] } },
          checkedIn: { $sum: { $cond: ['$checkedIn', 1, 0] } },
        }
      }
    ]);

    return stats[0] || {
      total: 0,
      confirmed: 0,
      pending: 0,
      cancelled: 0,
      waitlisted: 0,
      qrCodesGenerated: 0,
      qrCodesEmailSent: 0,
      checkedIn: 0,
    };
  }

  /**
   * Resend QR code email
   */
  async resendQrCodeEmail(registrationId: string): Promise<void> {
    const registration = await this.registrationModel.findById(registrationId)
      .populate('userId', 'name email')
      .populate('eventId', 'title date location')
      .exec();

    if (!registration) {
      throw new NotFoundException('Registration not found');
    }

    if (registration.status !== 'CONFIRMED') {
      throw new BadRequestException('Registration must be confirmed to send QR code');
    }

    if (!registration.qrCodeGenerated) {
      throw new BadRequestException('QR code not generated for this registration');
    }

    await this.sendQrCodeEmail(registration);
  }
}
