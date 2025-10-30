import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { MongooseModule } from '@nestjs/mongoose';
import { RegistrationQueueService } from './registration-queue.service';
import { RegistrationProcessor } from './registration.processor';
import { WorkshopQueueService } from './workshop-queue.service';
import { WorkshopProcessor } from './workshop.processor';
import { NotificationsModule } from '../notifications/notifications.module';
import { CacheModule } from '../cache/cache.module';

// Import schemas
import { Registration, RegistrationSchema } from '../event-registration/schemas/registration.schema';
import { Event, EventSchema } from '../event/schemas/event.schema';
import { CongressWorkshop, CongressWorkshopSchema } from '../congress/schemas/congress-workshop.schema';
import { WorkshopEnrollment, WorkshopEnrollmentSchema } from '../congress/schemas/workshop-enrollment.schema';

/**
 * Queue Module for Handling High-Traffic Operations
 * 
 * Uses Bull (Redis-based queue) to process:
 * - Event registrations
 * - Workshop enrollments
 * - Email sending
 * - QR code generation
 */
@Module({
  imports: [
    // Import Mongoose schemas for processors
    MongooseModule.forFeature([
      { name: Registration.name, schema: RegistrationSchema },
      { name: Event.name, schema: EventSchema },
      { name: CongressWorkshop.name, schema: CongressWorkshopSchema },
      { name: WorkshopEnrollment.name, schema: WorkshopEnrollmentSchema },
    ]),

    // Import NotificationsModule for EmailService
    NotificationsModule,

    // Import CacheModule for cache invalidation
    CacheModule,

    // Configure Bull with Redis
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST || 'localhost',
        port: parseInt(process.env.REDIS_PORT || '6379'),
        password: process.env.REDIS_PASSWORD,
        maxRetriesPerRequest: 3,
      },
      defaultJobOptions: {
        attempts: 3, // Retry failed jobs 3 times
        backoff: {
          type: 'exponential',
          delay: 2000, // Start with 2 second delay
        },
        removeOnComplete: 100, // Keep last 100 completed jobs
        removeOnFail: 500, // Keep last 500 failed jobs
      },
    }),

    // Registration Queue
    BullModule.registerQueue({
      name: 'registration',
      limiter: {
        max: 100, // Process max 100 jobs
        duration: 1000, // per second
      },
    }),

    // Workshop Enrollment Queue
    BullModule.registerQueue({
      name: 'workshop',
      limiter: {
        max: 50, // Process max 50 jobs
        duration: 1000, // per second
      },
    }),

    // Email Queue (lower priority)
    BullModule.registerQueue({
      name: 'email',
      limiter: {
        max: 20, // Process max 20 emails
        duration: 1000, // per second
      },
    }),
  ],
  providers: [
    RegistrationQueueService,
    RegistrationProcessor,
    WorkshopQueueService,
    WorkshopProcessor,
  ],
  exports: [
    RegistrationQueueService,
    WorkshopQueueService,
  ],
})
export class QueueModule {}
