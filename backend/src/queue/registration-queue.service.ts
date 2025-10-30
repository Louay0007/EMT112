import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

/**
 * Registration Queue Service
 * Handles high-traffic event registrations asynchronously
 */
@Injectable()
export class RegistrationQueueService {
  constructor(
    @InjectQueue('registration') private registrationQueue: Queue,
  ) {}

  /**
   * Add registration to queue
   * Returns immediately with job ID, processes in background
   */
  async addRegistration(data: {
    eventId: string;
    userId: string;
    formData: any;
  }): Promise<{ jobId: string; position: number }> {
    const job = await this.registrationQueue.add('process-registration', data, {
      priority: 1, // High priority
      removeOnComplete: true,
    });

    // Get waiting count as position estimate
    const waitingCount = await this.registrationQueue.getWaitingCount();

    return {
      jobId: job.id.toString(),
      position: waitingCount + 1, // 1-indexed for user display
    };
  }

  /**
   * Add QR code generation to queue
   */
  async addQrCodeGeneration(data: {
    registrationId: string;
    eventId: string;
    userId: string;
  }): Promise<string> {
    const job = await this.registrationQueue.add('generate-qr-code', data, {
      priority: 2, // Medium priority
    });

    return job.id.toString();
  }

  /**
   * Add email sending to queue
   */
  async addEmailJob(data: {
    to: string;
    subject: string;
    template: string;
    context: any;
  }): Promise<string> {
    const job = await this.registrationQueue.add('send-email', data, {
      priority: 3, // Lower priority
    });

    return job.id.toString();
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
    const job = await this.registrationQueue.getJob(jobId);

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
      this.registrationQueue.getWaitingCount(),
      this.registrationQueue.getActiveCount(),
      this.registrationQueue.getCompletedCount(),
      this.registrationQueue.getFailedCount(),
    ]);

    return { waiting, active, completed, failed };
  }

  /**
   * Clear completed jobs (maintenance)
   */
  async clearCompleted(): Promise<void> {
    await this.registrationQueue.clean(3600000); // Clear jobs older than 1 hour
  }
}
