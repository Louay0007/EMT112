import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserEventManagementController } from '../controllers/user-event-management.controller';
import { UserEventManagementService } from '../services/user-event-management.service';
import { Congress, CongressSchema } from '../schemas/congress.schema';
import { UserWorkshopSelection, UserWorkshopSelectionSchema } from '../schemas/user-workshop-selection.schema';
import { UserRoomAssignment, UserRoomAssignmentSchema } from '../schemas/user-room-assignment.schema';
import { CongressWorkshop, CongressWorkshopSchema } from '../schemas/congress-workshop.schema';
import { Room, RoomSchema } from '../schemas/room.schema';
import { Event, EventSchema } from '../../event/schemas/event.schema';
import { Registration, RegistrationSchema } from '../../event-registration/schemas/registration.schema';
import { User, UserSchema } from '../../user/schemas/user.schema';
import { AuthModule } from '../../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Congress.name, schema: CongressSchema },
      { name: UserWorkshopSelection.name, schema: UserWorkshopSelectionSchema },
      { name: UserRoomAssignment.name, schema: UserRoomAssignmentSchema },
      { name: CongressWorkshop.name, schema: CongressWorkshopSchema },
      { name: Room.name, schema: RoomSchema },
      { name: Event.name, schema: EventSchema },
      { name: Registration.name, schema: RegistrationSchema },
      { name: User.name, schema: UserSchema },
    ]),
    AuthModule,
  ],
  controllers: [UserEventManagementController],
  providers: [UserEventManagementService],
  exports: [UserEventManagementService],
})
export class UserEventManagementModule {}
