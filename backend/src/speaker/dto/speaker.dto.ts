export class CreateSpeakerProfileDto {
  name?: string;
  title?: string;
  organization?: string;
  location?: string;
  email?: string;
  website?: string;
  photo?: string;
  bio?: string;
  expertise?: string[];
  topics?: string[];
  achievements?: string[];
  awards?: string[];
}

export class UpdateSpeakerProfileDto {
  name?: string;
  title?: string;
  organization?: string;
  location?: string;
  email?: string;
  website?: string;
  photo?: string;
  bio?: string;
  expertise?: string[];
  topics?: string[];
  achievements?: string[];
  awards?: string[];
}

