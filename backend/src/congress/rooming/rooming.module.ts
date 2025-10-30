import { Module } from '@nestjs/common'
import { MongooseModule } from '@nestjs/mongoose'
import { RoomingController } from './rooming.controller'
import { RoomingService } from './rooming.service'
import { Congress, CongressSchema } from '../schemas/congress.schema'
import { Room, RoomSchema } from '../schemas/room.schema'
import { RoomAssignment, RoomAssignmentSchema } from '../schemas/room-assignment.schema'
import { User, UserSchema } from '../../user/schemas/user.schema'
import { Event, EventSchema } from '../../event/schemas/event.schema'
import { AuthModule } from '../../auth/auth.module'
import { Registration, RegistrationSchema } from '../../event-registration/schemas/registration.schema'
import { OrganizerModule } from '../../organizer/organizer.module'

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Congress.name, schema: CongressSchema },
      { name: Room.name, schema: RoomSchema },
      { name: RoomAssignment.name, schema: RoomAssignmentSchema },
      { name: User.name, schema: UserSchema },
      { name: Event.name, schema: EventSchema },
      { name: Registration.name, schema: RegistrationSchema },
    ]),
    AuthModule,
    OrganizerModule,
  ],
  controllers: [RoomingController],
  providers: [RoomingService],
  exports: [RoomingService],
})
export class RoomingModule {}
