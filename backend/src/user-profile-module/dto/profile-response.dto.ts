export class ProfileResponseDto {
  id: string;
  email: string;
  name: string;
  gender: string;
  role: string;
  
  // Personal Information
  branch?: string;
  phone?: string;
  bio?: string;
  profilePicture?: string;
  coverImage?: string;
  
  // Professional Information
  organization?: string;
  jobTitle?: string;
  
  // Location
  city?: string;
  country?: string;
  
  // Social Links
  linkedinUrl?: string;
  twitterUrl?: string;
  githubUrl?: string;
  websiteUrl?: string;
  
  // Verification Status
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  
  // Preferences
  preferences?: {
    emailNotifications?: boolean;
    smsNotifications?: boolean;
    marketingEmails?: boolean;
    language?: string;
    timezone?: string;
  };
  
  // Timestamps
  createdAt: Date;
  updatedAt: Date;
  lastLoginAt?: Date;

  // Statistics
  eventsAttended?: number;
  eventsOrganized?: number;
  workshopsCompleted?: number;

  constructor(partial: Partial<ProfileResponseDto>) {
    // Handle data transformation and type conversion
    if (partial) {
      // First assign all properties
      Object.assign(this, partial);

      // Then ensure required fields have proper values
      this.id = partial.id || '';
      this.email = partial.email || '';
      
      // Name handling - ensure we preserve the actual name
      if (partial.name) {
        this.name = partial.name;
      } else {
        this.name = '';
        console.warn('ProfileResponseDto: name is missing in partial data');
      }
      
      this.gender = partial.gender || '';
      this.role = partial.role || 'USER';
      this.isEmailVerified = partial.isEmailVerified || false;
      this.isPhoneVerified = partial.isPhoneVerified || false;
      this.isActive = partial.isActive !== false; // Default to true

      // Ensure preferences object exists
      if (!this.preferences) {
        this.preferences = {
          emailNotifications: true,
          smsNotifications: false,
          marketingEmails: false,
          language: 'en',
          timezone: 'UTC',
        };
      }

      // Handle dates properly
      if (partial.createdAt) {
        this.createdAt = typeof partial.createdAt === 'string'
          ? new Date(partial.createdAt)
          : partial.createdAt;
      } else {
        this.createdAt = new Date();
      }

      if (partial.updatedAt) {
        this.updatedAt = typeof partial.updatedAt === 'string'
          ? new Date(partial.updatedAt)
          : partial.updatedAt;
      } else {
        this.updatedAt = new Date();
      }

      if (partial.lastLoginAt) {
        this.lastLoginAt = typeof partial.lastLoginAt === 'string'
          ? new Date(partial.lastLoginAt)
          : partial.lastLoginAt;
      }
    }
  }
}
