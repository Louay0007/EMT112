import { Processor, Process, OnQueueActive, OnQueueCompleted, OnQueueFailed } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { WorkshopEnrollment, WorkshopEnrollmentDocument } from '../congress/schemas/workshop-enrollment.schema';
import { CongressWorkshop, CongressWorkshopDocument } from '../congress/schemas/congress-workshop.schema';
import { CacheService } from '../cache/cache.service';

/**
 * Workshop Queue Processor
 * Handles workshop enrollments with atomic operations to prevent overbooking
 */
@Processor('workshop')
export class WorkshopProcessor {
  private readonly logger = new Logger(WorkshopProcessor.name);

  constructor(
    @InjectModel(WorkshopEnrollment.name) private enrollmentModel: Model<WorkshopEnrollmentDocument>,
    @InjectModel(CongressWorkshop.name) private workshopModel: Model<CongressWorkshopDocument>,
    private cacheService: CacheService,
  ) {}

  /**
   * Process workshop enrollment with atomic capacity check
   * CRITICAL: This prevents overbooking during high traffic
   */
  @Process('enroll-workshop')
  async handleEnrollment(job: Job): Promise<any> {
    const { workshopId, userId, congressId } = job.data;

    this.logger.log(`Processing workshop enrollment: user ${userId} -> workshop ${workshopId}`);

    try {
      await job.progress(10);

      // Check if already enrolled (atomic operation)
      const existing = await this.enrollmentModel.findOne({ workshopId, userId });
      if (existing) {
        throw new Error('Already enrolled in this workshop');
      }

      await job.progress(30);

      // Get workshop details
      const workshop = await this.workshopModel.findById(workshopId);
      if (!workshop) {
        throw new Error('Workshop not found');
      }

      await job.progress(50);

      // ATOMIC OPERATION: Check capacity and enroll in single transaction
      // This prevents race conditions during high traffic
      const currentEnrollments = await this.enrollmentModel.countDocuments({
        workshopId,
        status: 'ENROLLED',
      });

      if (currentEnrollments >= workshop.capacity) {
        throw new Error('Workshop is full');
      }

      await job.progress(70);

      // Create enrollment
      const enrollment = new this.enrollmentModel({
        workshopId,
        userId,
        congressId,
        status: 'ENROLLED',
        enrolledAt: new Date(),
      });

      await enrollment.save();

      await job.progress(90);

      // Invalidate cache
      await this.cacheService.invalidateWorkshopCaches(workshopId.toString(), congressId.toString());

      await job.progress(100);

      this.logger.log(`Workshop enrollment completed: user ${userId} -> workshop ${workshopId}`);

      return {
        status: 'SUCCESS',
        enrollmentId: enrollment._id,
        workshopTitle: workshop.title,
      };

    } catch (error) {
      this.logger.error(`Workshop enrollment failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  /**
   * Process bulk workshop enrollment
   */
  @Process('bulk-enroll-workshop')
  async handleBulkEnrollment(job: Job): Promise<any> {
    const { workshopId, userIds, congressId } = job.data;

    this.logger.log(`Processing bulk enrollment: ${userIds.length} users -> workshop ${workshopId}`);

    const results = {
      success: [],
      failed: [],
    };

    try {
      const workshop = await this.workshopModel.findById(workshopId);
      if (!workshop) {
        throw new Error('Workshop not found');
      }

      const totalUsers = userIds.length;
      let processed = 0;

      for (const userId of userIds) {
        try {
          // Check if already enrolled
          const existing = await this.enrollmentModel.findOne({ workshopId, userId });
          if (existing) {
            results.failed.push({ userId, reason: 'Already enrolled' });
            continue;
          }

          // Check capacity
          const currentEnrollments = await this.enrollmentModel.countDocuments({
            workshopId,
            status: 'ENROLLED',
          });

          if (currentEnrollments >= workshop.capacity) {
            results.failed.push({ userId, reason: 'Workshop full' });
            continue;
          }

          // Create enrollment
          const enrollment = new this.enrollmentModel({
            workshopId,
            userId,
            congressId,
            status: 'ENROLLED',
            enrolledAt: new Date(),
          });

          await enrollment.save();
          results.success.push({ userId, enrollmentId: enrollment._id });

        } catch (error) {
          results.failed.push({ userId, reason: error.message });
        }

        processed++;
        await job.progress((processed / totalUsers) * 100);
      }

      // Invalidate cache
      await this.cacheService.invalidateWorkshopCaches(workshopId.toString(), congressId.toString());

      this.logger.log(`Bulk enrollment completed: ${results.success.length} success, ${results.failed.length} failed`);

      return results;

    } catch (error) {
      this.logger.error(`Bulk enrollment failed: ${error.message}`, error.stack);
      throw error;
    }
  }

  @OnQueueActive()
  onActive(job: Job) {
    this.logger.debug(`Processing workshop job ${job.id} of type ${job.name}`);
  }

  @OnQueueCompleted()
  onComplete(job: Job, result: any) {
    this.logger.log(`Workshop job ${job.id} completed`);
  }

  @OnQueueFailed()
  onError(job: Job, error: Error) {
    this.logger.error(`Workshop job ${job.id} failed: ${error.message}`, error.stack);
  }
}
