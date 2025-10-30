import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { FeedController } from './feed.controller';
import { FeedService } from './feed.service';
import { Event, EventSchema } from '../event/schemas/event.schema';
import { EnrollmentForm, EnrollmentFormSchema } from '../organizer/enrollment/schemas/enrollment-form.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Event.name, schema: EventSchema },
      { name: EnrollmentForm.name, schema: EnrollmentFormSchema },
    ]),
  ],
  controllers: [FeedController],
  providers: [FeedService],
  exports: [FeedService],
})
export class FeedModule {}
