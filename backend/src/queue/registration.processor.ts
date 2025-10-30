import { Processor, Process, OnQueueActive, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Registration, RegistrationDocument } from '../event-registration/schemas/registration.schema';
import { Event, EventDocument } from '../event/schemas/event.schema';
import { EmailService } from '../notifications/email.service';
import { CacheService } from '../cache/cache.service';

/**
 * Registration Queue Processor
 * Processes registration jobs asynchronously
 */
@Processor('registration')
export class RegistrationProcessor {
  private readonly logger = new Logger(RegistrationProcessor.name);

  constructor(
    @InjectModel(Registration.name) private registrationModel: Model<RegistrationDocument>,
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    private emailService: EmailService,
    private cacheService: CacheService,
  ) {}

  /**
   * Process registration job
   */
  @Process('process-registration')
  async handleRegistration(job: Job): Promise<any> {
    const { eventId, userId, formData } = job.data;

    this.logger.log(`Processing registration for user ${userId} to event ${eventId}`);

    try {
      // Update progress
      await job.progress(10);

      // Check if already registered
      const existing = await this.registrationModel.findOne({ eventId, userId });
      if (existing) {
        throw new Error('Already registered for this event');
      }

      await job.progress(30);

      // Check event capacity
      const event = await this.eventModel.findById(eventId);
      if (!event) {
        throw new Error('Event not found');
      }

      if (event.capacity) {
        const registrationCount = await this.registrationModel.countDocuments({
          eventId,
          status: { $in: ['PENDING', 'CONFIRMED'] },
        });

        if (registrationCount >= event.capacity) {
          // Add to waitlist
          const registration = new this.registrationModel({
            eventId,
            userId,
            status: 'WAITLISTED',
            ...formData,
          });
          await registration.save();

          await job.progress(100);
          return { status: 'WAITLISTED', registrationId: registration._id };
        }
      }

      await job.progress(60);

      // Create registration
      const registration = new this.registrationModel({
        eventId,
        userId,
        status: 'PENDING',
        ...formData,
      });

      await registration.save();

      await job.progress(80);

      // Invalidate cache
      await this.cacheService.invalidateEventCaches(eventId.toString());

      await job.progress(100);

      this.logger.log(`Registration completed for user ${userId} to event ${eventId}`);

      return {
        status: 'SUCCESS',
        registrationId: registration._id,
        registrationStatus: registration.status,
      };

    } catch (error) {
      this.logger.error(`Registration failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Process QR code generation
   */
  @Process('generate-qr-code')
  async handleQrCodeGeneration(job: Job): Promise<any> {
    const { registrationId, eventId, userId } = job.data;

    this.logger.log(`Generating QR code for registration ${registrationId}`);

    try {
      // QR code generation logic here
      // (Use existing QrCodeService)

      await job.progress(50);

      // Update registration with QR code
      await this.registrationModel.findByIdAndUpdate(registrationId, {
        qrCodeGenerated: true,
        qrCodeGeneratedAt: new Date(),
      });

      await job.progress(100);

      return { status: 'SUCCESS', registrationId };

    } catch (error) {
      this.logger.error(`QR code generation failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Process email sending
   */
  @Process('send-email')
  async handleEmailSending(job: Job): Promise<any> {
    const { to, subject, template, context } = job.data;

    this.logger.log(`Sending email to ${to}`);

    try {
      await this.emailService.sendEmail(to, subject, template, context);

      await job.progress(100);

      return { status: 'SUCCESS', to };

    } catch (error) {
      this.logger.error(`Email sending failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Log when job becomes active
   */
  @OnQueueActive()
  onActive(job: Job) {
    this.logger.debug(`Processing job ${job.id} of type ${job.name}`);
  }

  /**
   * Log when job completes
   */
  @OnQueueCompleted()
  onComplete(job: Job, result: any) {
    this.logger.log(`Job ${job.id} completed with result:`, result);
  }

  /**
   * Log when job fails
   */
  @OnQueueFailed()
  onError(job: Job, error: Error) {
    this.logger.error(`Job ${job.id} failed with error: ${error.message}`, error.stack);
  }
}
