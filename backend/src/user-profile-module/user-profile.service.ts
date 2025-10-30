import { Injectable, NotFoundException, BadRequestException, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../user/schemas/user.schema';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ProfileResponseDto } from './dto/profile-response.dto';

@Injectable()
export class UserProfileService {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
  ) {}

  /**
   * Get user profile by ID
   */
  async getProfile(userId: string): Promise<ProfileResponseDto> {
    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    console.log('Getting profile for user ID:', userId);

    const user = await this.userModel
      .findById(userId)
      .select('-password -otp -otpExpires -resetToken -resetTokenExpires -passwordResetAt -resetPasswordToken -resetPasswordExpires')
      .lean()
      .exec();

    if (!user) {
      console.log('User not found for ID:', userId);
      throw new NotFoundException('User profile not found');
    }

    console.log('Found user:', user._id, user.name, user.email);
    console.log('User object keys:', Object.keys(user));
    console.log('Full user data:', JSON.stringify(user, null, 2));

    // Map all user fields to profile data with rich information
    // Note: This is for ATTENDEES only - all should have USER role
    const profileData = {
      id: user._id.toString(),
      email: user.email || '',
      name: user.name || 'User',
      role: 'USER', // Attendees are always USER role
      isEmailVerified: user.isEmailVerified || false,
      
      // Personal Information
      gender: user.gender,
      bio: user.bio,
      profilePicture: user.photo,
      
      // Professional Information
      jobTitle: user.title,
      organization: user.organization,
      branch: user.branch,
      
      // Contact Information
      phone: user.phone,
      city: user.city,
      country: user.country,
      
      // Social Links
      linkedinUrl: user.linkedinUrl,
      twitterUrl: user.twitterUrl,
      githubUrl: user.githubUrl,
      websiteUrl: user.websiteUrl,
      
      // Preferences
      preferences: user.preferences || {
        emailNotifications: true,
        smsNotifications: false,
        marketingEmails: false,
        language: 'en',
        timezone: 'UTC',
      },
      
      // Account Status
      isActive: user.isActive !== false,
      isPhoneVerified: false, // Not tracked in current schema
      
      // Statistics (placeholder - should be calculated from event registrations)
      eventsAttended: 0,
      eventsOrganized: 0,
      workshopsCompleted: 0,
      
      // Timestamps
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };

    console.log('Profile data to return:', profileData);

    try {
      return new ProfileResponseDto(profileData);
    } catch (error) {
      console.error('Error creating ProfileResponseDto:', error);
      throw error;
    }
  }

  /**
   * Get public profile (limited information)
   */
  async getPublicProfile(userId: string): Promise<Partial<ProfileResponseDto>> {
    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    const user = await this.userModel
      .findById(userId)
      .select('name email gender branch bio organization title photo role')
      .lean()
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      gender: user.gender as 'male' | 'female',
      role: user.role as 'USER' | 'ADMIN' | 'ORGANIZER' | 'SPEAKER',
      branch: user.branch,
      bio: user.bio,
      organization: user.organization,
      jobTitle: user.title,
      profilePicture: user.photo,
    };
  }

  /**
   * Update user profile
   */
  async updateProfile(
    userId: string,
    updateProfileDto: UpdateProfileDto,
  ): Promise<ProfileResponseDto> {
    try {
      console.log('🔄 Starting profile update for user:', userId);
      console.log('📝 Update data received:', updateProfileDto);

      if (!userId) {
        throw new BadRequestException('User ID is required');
      }

      // Check if email is being changed and if it's already taken
      if (updateProfileDto.email) {
        const existingUser = await this.userModel
          .findOne({ email: updateProfileDto.email, _id: { $ne: userId } })
          .exec();

        if (existingUser) {
          throw new BadRequestException('Email is already in use');
        }

        // If email is changed, mark as unverified
        updateProfileDto['isEmailVerified'] = false;
      }

      // Map jobTitle to title (database field name)
      const updateData: any = { ...updateProfileDto };
      if (updateProfileDto.jobTitle !== undefined) {
        updateData.title = updateProfileDto.jobTitle;
        delete updateData.jobTitle;
      }

      console.log('💾 Saving update to database:', updateData);

      const updatedUser = await this.userModel
        .findByIdAndUpdate(
          userId,
          { $set: updateData },
          { new: true, runValidators: true },
        )
        .select('-password -otp -otpExpires -resetToken -resetTokenExpires -passwordResetAt -resetPasswordToken -resetPasswordExpires')
        .lean()
        .exec();

      if (!updatedUser) {
        console.error('❌ User not found:', userId);
        throw new NotFoundException('User not found');
      }

      console.log('✅ User updated in database:', updatedUser._id);

    // Return with properly mapped fields
    // Note: Attendees are always USER role
    const profileData = {
      id: updatedUser._id.toString(),
      email: updatedUser.email,
      name: updatedUser.name,
      role: 'USER', // Attendees are always USER role
      isEmailVerified: updatedUser.isEmailVerified || false,
      gender: updatedUser.gender,
      bio: updatedUser.bio,
      profilePicture: updatedUser.photo,
      jobTitle: updatedUser.title,
      organization: updatedUser.organization,
      branch: updatedUser.branch,
      phone: updatedUser.phone,
      city: updatedUser.city,
      country: updatedUser.country,
      linkedinUrl: updatedUser.linkedinUrl,
      twitterUrl: updatedUser.twitterUrl,
      githubUrl: updatedUser.githubUrl,
      websiteUrl: updatedUser.websiteUrl,
      preferences: updatedUser.preferences || {},
      isActive: updatedUser.isActive !== false,
      isPhoneVerified: false,
      eventsAttended: 0,
      eventsOrganized: 0,
      workshopsCompleted: 0,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    };

      console.log('✅ Returning updated profile data');
      return new ProfileResponseDto(profileData);
    } catch (error) {
      console.error('❌ Error updating profile:', error.message);
      throw error;
    }
  }

  /**
   * Change user password
   */
  async changePassword(
    userId: string,
    changePasswordDto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const { currentPassword, newPassword, confirmPassword } = changePasswordDto;

    // Check if new password matches confirmation
    if (newPassword !== confirmPassword) {
      throw new BadRequestException('New password and confirmation do not match');
    }

    // Get user with password
    const user = await this.userModel.findById(userId).exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Check if new password is same as current
    const isSamePassword = await bcrypt.compare(newPassword, user.password);

    if (isSamePassword) {
      throw new BadRequestException('New password must be different from current password');
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await this.userModel
      .findByIdAndUpdate(userId, { password: hashedPassword })
      .exec();

    return { message: 'Password changed successfully' };
  }

  /**
   * Upload profile picture or cover image
   */
  async uploadProfileImage(
    userId: string,
    imageUrl: string,
    type: 'profile' | 'cover' = 'profile',
  ): Promise<ProfileResponseDto> {
    // Map to actual database field name
    const updateField = type === 'profile' ? 'photo' : 'coverImage';

    const updatedUser = await this.userModel
      .findByIdAndUpdate(
        userId,
        { [updateField]: imageUrl },
        { new: true, runValidators: true },
      )
      .select('-password -otp -otpExpires -resetToken -resetTokenExpires -passwordResetAt -resetPasswordToken -resetPasswordExpires')
      .lean()
      .exec();

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    // Return with properly mapped fields
    // Note: Attendees are always USER role
    const profileData = {
      id: updatedUser._id.toString(),
      email: updatedUser.email,
      name: updatedUser.name,
      role: 'USER', // Attendees are always USER role
      isEmailVerified: updatedUser.isEmailVerified || false,
      gender: updatedUser.gender,
      bio: updatedUser.bio,
      profilePicture: updatedUser.photo,
      jobTitle: updatedUser.title,
      organization: updatedUser.organization,
      branch: updatedUser.branch,
      phone: updatedUser.phone,
      city: updatedUser.city,
      country: updatedUser.country,
      linkedinUrl: updatedUser.linkedinUrl,
      twitterUrl: updatedUser.twitterUrl,
      githubUrl: updatedUser.githubUrl,
      websiteUrl: updatedUser.websiteUrl,
      preferences: updatedUser.preferences || {},
      isActive: updatedUser.isActive !== false,
      isPhoneVerified: false,
      eventsAttended: 0,
      eventsOrganized: 0,
      workshopsCompleted: 0,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    };

    return new ProfileResponseDto(profileData);
  }

  /**
   * Delete profile picture or cover image
   */
  async deleteProfileImage(
    userId: string,
    type: 'profile' | 'cover' = 'profile',
  ): Promise<ProfileResponseDto> {
    // Map to actual database field name
    const updateField = type === 'profile' ? 'photo' : 'coverImage';

    const updatedUser = await this.userModel
      .findByIdAndUpdate(
        userId,
        { $unset: { [updateField]: 1 } },
        { new: true, runValidators: true },
      )
      .select('-password -otp -otpExpires -resetToken -resetTokenExpires -passwordResetAt -resetPasswordToken -resetPasswordExpires')
      .lean()
      .exec();

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    // Return with properly mapped fields
    // Note: Attendees are always USER role
    const profileData = {
      id: updatedUser._id.toString(),
      email: updatedUser.email,
      name: updatedUser.name,
      role: 'USER', // Attendees are always USER role
      isEmailVerified: updatedUser.isEmailVerified || false,
      gender: updatedUser.gender,
      bio: updatedUser.bio,
      profilePicture: updatedUser.photo,
      jobTitle: updatedUser.title,
      organization: updatedUser.organization,
      branch: updatedUser.branch,
      phone: updatedUser.phone,
      city: updatedUser.city,
      country: updatedUser.country,
      linkedinUrl: updatedUser.linkedinUrl,
      twitterUrl: updatedUser.twitterUrl,
      githubUrl: updatedUser.githubUrl,
      websiteUrl: updatedUser.websiteUrl,
      preferences: updatedUser.preferences || {},
      isActive: updatedUser.isActive !== false,
      isPhoneVerified: false,
      eventsAttended: 0,
      eventsOrganized: 0,
      workshopsCompleted: 0,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    };

    return new ProfileResponseDto(profileData);
  }

  /**
   * Update user preferences
   */
  async updatePreferences(
    userId: string,
    preferences: Partial<{
      emailNotifications: boolean;
      smsNotifications: boolean;
      marketingEmails: boolean;
      language: string;
      timezone: string;
    }>,
  ): Promise<ProfileResponseDto> {
    const updatedUser = await this.userModel
      .findByIdAndUpdate(
        userId,
        { $set: { preferences } },
        { new: true, runValidators: true },
      )
      .select('-password -otp -otpExpires -resetToken -resetTokenExpires -passwordResetAt -resetPasswordToken -resetPasswordExpires')
      .lean()
      .exec();

    if (!updatedUser) {
      throw new NotFoundException('User not found');
    }

    // Return with properly mapped fields
    // Note: Attendees are always USER role
    const profileData = {
      id: updatedUser._id.toString(),
      email: updatedUser.email,
      name: updatedUser.name,
      role: 'USER', // Attendees are always USER role
      isEmailVerified: updatedUser.isEmailVerified || false,
      gender: updatedUser.gender,
      bio: updatedUser.bio,
      profilePicture: updatedUser.photo,
      jobTitle: updatedUser.title,
      organization: updatedUser.organization,
      branch: updatedUser.branch,
      phone: updatedUser.phone,
      city: updatedUser.city,
      country: updatedUser.country,
      linkedinUrl: updatedUser.linkedinUrl,
      twitterUrl: updatedUser.twitterUrl,
      githubUrl: updatedUser.githubUrl,
      websiteUrl: updatedUser.websiteUrl,
      preferences: updatedUser.preferences || {},
      isActive: updatedUser.isActive !== false,
      isPhoneVerified: false,
      eventsAttended: 0,
      eventsOrganized: 0,
      workshopsCompleted: 0,
      createdAt: updatedUser.createdAt,
      updatedAt: updatedUser.updatedAt,
    };

    return new ProfileResponseDto(profileData);
  }

  /**
   * Update user statistics
   */
  async updateStatistics(
    userId: string,
    statistics: Partial<{
      eventsAttended: number;
      eventsOrganized: number;
      workshopsCompleted: number;
      totalRegistrations: number;
    }>,
  ): Promise<void> {
    await this.userModel
      .findByIdAndUpdate(
        userId,
        { $inc: statistics },
        { new: true },
      )
      .exec();
  }

  /**
   * Deactivate user account
   */
  async deactivateAccount(userId: string): Promise<{ message: string }> {
    const user = await this.userModel
      .findByIdAndUpdate(userId, { isActive: false }, { new: true })
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return { message: 'Account deactivated successfully' };
  }

  /**
   * Reactivate user account
   */
  async reactivateAccount(userId: string): Promise<{ message: string }> {
    const user = await this.userModel
      .findByIdAndUpdate(userId, { isActive: true }, { new: true })
      .exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return { message: 'Account reactivated successfully' };
  }
  /**
   * Get user activity summary
   */
  async getActivitySummary(userId: string): Promise<any> {
    if (!userId) {
      throw new BadRequestException('User ID is required');
    }

    const user = (await this.userModel.findById(userId).lean().exec()) as any;

    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Since the current schema doesn't track activity, return defaults
    return {
      statistics: {
        eventsAttended: 0,
        eventsOrganized: 0,
        workshopsCompleted: 0,
        totalRegistrations: 0,
      },
      lastLoginAt: null,
      memberSince: user.createdAt,
    };
  }

  /**
   * TEMPORARY: Get first user for testing when auth is disabled
   */
  async getFirstUserForTesting() {
    console.log('Looking for first user in database...');
    const user = await this.userModel.findOne().exec();
    if (user) {
      console.log('Found first user:', user._id, user.name, user.email);
    } else {
      console.log('No users found in database');
    }
    return user;
  }

  /**
   * DEBUG: Get all users for debugging
   */
  async getAllUsersForDebug() {
    console.log('Getting all users for debug...');
    const users = await this.userModel.find({}, '-password').lean().exec();
    console.log(`Found ${users.length} users`);
    return users;
  }
}
