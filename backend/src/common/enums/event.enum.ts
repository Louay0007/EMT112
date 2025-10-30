export enum EventStatus {
  DRAFT = 'DRAFT',
  PUBLISHED = 'PUBLISHED',
  CANCELLED = 'CANCELLED'
}

export enum EventCategory {
  CS = 'CS',
  RAS = 'RAS',
  IAS = 'IAS',
  WIE = 'WIE'
}

export enum EventType {
  CONGRESS = 'CONGRESS',
  CONFERENCE = 'CONFERENCE',
  HACKATHON = 'HACKATHON',
  NORMAL = 'NORMAL',
  ONLINE = 'ONLINE'
}

export enum SpeakerStatus {
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED'
}

export enum RegistrationStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
  WAITLISTED = 'WAITLISTED'
}
