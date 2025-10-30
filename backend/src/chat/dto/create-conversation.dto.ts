import { IsArray, IsMongoId } from 'class-validator';

export class CreateConversationDto {
  @IsArray()
  @IsMongoId({ each: true })
  members: string[];
}
