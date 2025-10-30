
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { ChatController } from './chat.controller';
import { ChatGateway } from './chat.gateway';
import { ConversationService } from './conversation.service';
import { MessageService } from './message.service';
import { Conversation, ConversationSchema } from './schemas/conversation.schema';
import { Message, MessageSchema } from './schemas/message.schema';
import { User, UserSchema } from '../auth/schemas/user.schema';
import { Registration, RegistrationSchema } from '../event-registration/schemas/registration.schema';
import { ChatRequest, ChatRequestSchema } from './schemas/chat-request.schema';
import { AuthModule } from '../auth/auth.module';
import { ChatRequestService } from './chat-request.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Conversation.name, schema: ConversationSchema },
      { name: Message.name, schema: MessageSchema },
      { name: User.name, schema: UserSchema },
      { name: Registration.name, schema: RegistrationSchema },
      { name: ChatRequest.name, schema: ChatRequestSchema },
    ]),
    AuthModule,
  ],
  controllers: [ChatController],
  providers: [
    ChatGateway, 
    ConversationService, 
    MessageService, 
    ChatRequestService,
    JwtService
  ],
})
export class ChatModule {}
