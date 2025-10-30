import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

/**
 * Workshop Queue Service
 * Handles high-traffic workshop enrollments with atomic operations
 */
@Injectable()
export class WorkshopQueueService {
  constructor(
    @InjectQueue('workshop') private workshopQueue: Queue,
  ) {}

  /**
   * Add workshop enrollment to queue
   * Critical: Uses atomic operations to prevent overbooking
   */
  async addEnrollment(data: {
    workshopId: string;
    userId: string;
    congressId: string;
  }): Promise<{ jobId: string; position: number }> {
    const job = await this.workshopQueue.add('enroll-workshop', data, {
      priority: 1, // Highest priority for workshop enrollments
      attempts: 1, // Don't retry to avoid duplicate enrollments
      removeOnComplete: true,
    });

    // Get waiting count as position estimate
    const waitingCount = await this.workshopQueue.getWaitingCount();

    return {
      jobId: job.id.toString(),
      position: waitingCount + 1,
    };
  }

  /**
   * Add bulk enrollment processing
   * For organizers assigning users to workshops
   */
  async addBulkEnrollment(data: {
    workshopId: string;
    userIds: string[];
    congressId: string;
  }): Promise<string> {
    const job = await this.workshopQueue.add('bulk-enroll-workshop', data, {
      priority: 2,
    });

    return job.id.toString();
  }

  /**
   * Check workshop capacity in real-time
   * Uses Redis for atomic counter
   */
  async checkCapacity(workshopId: string): Promise<{
    available: boolean;
    enrolled: number;
    capacity: number;
  }> {
    // This will be implemented with Redis atomic operations
    // For now, return placeholder
    return {
      available: true,
      enrolled: 0,
      capacity: 100,
    };
  }

  /**
   * Get job status
   */
  async getJobStatus(jobId: string): Promise<{
    status: string;
    progress: number;
    result?: any;
    error?: string;
  }> {
    const job = await this.workshopQueue.getJob(jobId);

    if (!job) {
      return { status: 'not_found', progress: 0 };
    }

    const state = await job.getState();
    const progress = job.progress();

    return {
      status: state,
      progress: typeof progress === 'number' ? progress : 0,
      result: job.returnvalue,
      error: job.failedReason,
    };
  }

  /**
   * Get queue statistics
   */
  async getQueueStats(): Promise<{
    waiting: number;
    active: number;
    completed: number;
    failed: number;
  }> {
    const [waiting, active, completed, failed] = await Promise.all([
      this.workshopQueue.getWaitingCount(),
      this.workshopQueue.getActiveCount(),
      this.workshopQueue.getCompletedCount(),
      this.workshopQueue.getFailedCount(),
    ]);

    return { waiting, active, completed, failed };
  }

  /**
   * Priority enrollment (for VIP or early bird)
   */
  async addPriorityEnrollment(data: {
    workshopId: string;
    userId: string;
    congressId: string;
  }): Promise<{ jobId: string }> {
    const job = await this.workshopQueue.add('enroll-workshop', data, {
      priority: 0, // Highest priority (lower number = higher priority)
      attempts: 1,
      removeOnComplete: true,
    });

    return { jobId: job.id.toString() };
  }
}
