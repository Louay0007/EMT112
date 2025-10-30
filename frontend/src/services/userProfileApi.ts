import { api } from './api';

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  gender: string; // Changed to string to match backend
  role: string; // Changed to string to match backend
  branch?: string;
  phone?: string;
  bio?: string;
  organization?: string;
  jobTitle?: string;
  city?: string;
  country?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  githubUrl?: string;
  websiteUrl?: string;
  profilePicture?: string;
  isEmailVerified: boolean;
  isPhoneVerified: boolean;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  lastLoginAt?: string;
  eventsAttended?: number;
  eventsOrganized?: number;
  workshopsCompleted?: number;
  preferences?: {
    emailNotifications?: boolean;
    smsNotifications?: boolean;
    marketingEmails?: boolean;
    language?: string;
    timezone?: string;
  };
}

export interface UpdateProfileRequest {
  name?: string;
  email?: string;
  gender?: string; // Changed from enum to string
  branch?: string;
  phone?: string;
  bio?: string;
  organization?: string;
  jobTitle?: string;
  city?: string;
  country?: string;
  linkedinUrl?: string;
  twitterUrl?: string;
  githubUrl?: string;
  websiteUrl?: string;
}

export interface ChangePasswordRequest {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface UserActivitySummary {
  statistics: {
    eventsAttended: number;
    eventsOrganized: number;
    workshopsCompleted: number;
    totalRegistrations: number;
  };
  lastLoginAt?: string;
  memberSince: string;
}

export interface UpdatePreferencesRequest {
  emailNotifications?: boolean;
  smsNotifications?: boolean;
  marketingEmails?: boolean;
  language?: string;
  timezone?: string;
}

class UserProfileApi {
  /**
   * Get current user's profile
   */
  async getProfile(): Promise<UserProfile> {
    const response = await api.get('/user/profile');
    return response.data;
  }

  /**
   * Get public profile by user ID
   */
  async getPublicProfile(userId: string): Promise<Partial<UserProfile>> {
    const response = await api.get(`/user/profile/${userId}/public`);
    return response.data;
  }

  /**
   * Update user profile
   */
  async updateProfile(data: UpdateProfileRequest): Promise<UserProfile> {
    const response = await api.put('/user/profile', data);
    return response.data;
  }

  /**
   * Change password
   */
  async changePassword(data: ChangePasswordRequest): Promise<{ message: string }> {
    const response = await api.post('/user/profile/change-password', data);
    return response.data;
  }

  /**
   * Upload profile picture
   */
  async uploadProfilePicture(file: File, type: 'profile' | 'cover' = 'profile'): Promise<UserProfile> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', type);

    const response = await api.post('/user/profile/upload-picture', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  }

  /**
   * Delete profile picture
   */
  async deleteProfilePicture(type: 'profile' | 'cover' = 'profile'): Promise<UserProfile> {
    const response = await api.delete(`/user/profile/picture/${type}`);
    return response.data;
  }

  /**
   * Update user preferences
   */
  async updatePreferences(data: UpdatePreferencesRequest): Promise<UserProfile> {
    const response = await api.put('/user/profile/preferences', data);
    return response.data;
  }

  /**
   * Get user activity summary
   */
  async getActivitySummary(): Promise<UserActivitySummary> {
    const response = await api.get('/user/profile/activity');
    return response.data;
  }

  /**
   * Deactivate account
   */
  async deactivateAccount(): Promise<{ message: string }> {
    const response = await api.post('/user/profile/deactivate');
    return response.data;
  }

  /**
   * Reactivate account
   */
  async reactivateAccount(): Promise<{ message: string }> {
    const response = await api.post('/user/profile/reactivate');
    return response.data;
  }
}

export const userProfileApi = new UserProfileApi();
