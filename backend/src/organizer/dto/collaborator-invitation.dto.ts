import { 
  IsString, 
  IsNotEmpty, 
  IsOptional, 
  MaxLength, 
  IsEmail, 
  IsArray, 
  ArrayMinSize,
  ArrayMaxSize,
  IsEnum
} from 'class-validator';

/**
 * DTO for inviting collaborators by their user IDs
 */
export class InviteCollaboratorDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one collaborator must be invited' })
  @ArrayMaxSize(10, { message: 'Cannot invite more than 10 collaborators at once' })
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  inviteeIds: string[];

  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Message cannot exceed 500 characters' })
  message?: string;
}

/**
 * DTO for inviting collaborators by their email addresses
 */
export class InviteCollaboratorByEmailDto {
  @IsArray()
  @ArrayMinSize(1, { message: 'At least one email must be provided' })
  @ArrayMaxSize(10, { message: 'Cannot invite more than 10 collaborators at once' })
  @IsEmail({}, { each: true, message: 'All emails must be valid' })
  @IsNotEmpty({ each: true })
  emails: string[];
  
  @IsString()
  @IsOptional()
  @MaxLength(500, { message: 'Message cannot exceed 500 characters' })
  message?: string;
}

/**
 * DTO for responding to an invitation
 */
export class RespondToInvitationDto {
  @IsString()
  @IsNotEmpty()
  @IsEnum(['accept', 'reject'], { message: 'Action must be either "accept" or "reject"' })
  action: 'accept' | 'reject';
}
