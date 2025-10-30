import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WorkshopsService } from './workshops.service';
import { WorkshopsController } from './workshops.controller';
import { Congress, CongressSchema } from '../schemas/congress.schema';
import { CongressWorkshop, CongressWorkshopSchema } from '../schemas/congress-workshop.schema';
import { WorkshopEnrollment, WorkshopEnrollmentSchema } from '../schemas/workshop-enrollment.schema';
import { User, UserSchema } from '../../user/schemas/user.schema';
import { Event, EventSchema } from '../../event/schemas/event.schema';
import { AuthModule } from '../../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Congress.name, schema: CongressSchema },
      { name: CongressWorkshop.name, schema: CongressWorkshopSchema },
      { name: WorkshopEnrollment.name, schema: WorkshopEnrollmentSchema },
      { name: User.name, schema: UserSchema },
      { name: Event.name, schema: EventSchema },
    ]),
    AuthModule
  ],
  providers: [WorkshopsService],
  controllers: [WorkshopsController],
})
export class WorkshopsModule {}

















