import {
  Controller,
  Get,
  Put,
  Post,
  Delete,
  Body,
  Param,
  UseGuards,
  Request,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UserProfileService } from './user-profile.service';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ProfileResponseDto } from './dto/profile-response.dto';
// Import your auth guards
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('user/profile')
// @UseGuards(JwtAuthGuard) // Temporarily disabled for debugging
export class UserProfileController {
  constructor(private readonly userProfileService: UserProfileService) {}

  /**
   * Get current user's profile
   * GET /user/profile
   */
  @Get()
  async getMyProfile(@Request() req): Promise<ProfileResponseDto> {
    try {
      // TEMPORARY: For debugging, try to get first user from database
      const userId = req.user?.id || req.user?.userId;

      if (!userId) {
        console.log('⚠️ No user ID from auth, trying to get first user for testing');
        // If no user ID from auth, get the first user for testing
        try {
          const firstUser = await this.userProfileService.getFirstUserForTesting();
          if (firstUser) {
            console.log('✅ Found first user for testing:', firstUser._id);
            return await this.userProfileService.getProfile(firstUser._id.toString());
          }
        } catch (testError) {
          console.error('❌ Error getting test user:', testError);
        }
        throw new BadRequestException('No authenticated user and no test user found');
      }

      console.log('✅ Using authenticated user ID:', userId);
      const profile = await this.userProfileService.getProfile(userId);
      console.log('✅ Profile retrieved successfully for user:', userId);
      return profile;
    } catch (error) {
      console.error('❌ Error in getMyProfile:', error.message, error.stack);
      throw new BadRequestException(`Failed to load profile: ${error.message}`);
    }
  }

  /**
   * DEBUG: Get all users (temporary for testing)
   * GET /user/profile/debug/users
   */
  @Get('debug/users')
  async getAllUsers() {
    try {
      const users = await this.userProfileService.getAllUsersForDebug();
      return { count: users.length, users };
    } catch (error) {
      console.error('Error getting users:', error);
      throw error;
    }
  }

  /**
   * Get public profile by user ID
   * GET /user/profile/:userId/public
   */
  @Get(':userId/public')
  async getPublicProfileById(
    @Param('userId') userId: string,
  ): Promise<Partial<ProfileResponseDto>> {
    return this.userProfileService.getPublicProfile(userId);
  }

  /**
   * Update current user's profile
   * PUT /user/profile
   */
  @Put()
  async updateProfile(
    @Request() req,
    @Body() updateProfileDto: UpdateProfileDto,
  ): Promise<ProfileResponseDto> {
    try {
      const userId = req.user?.id || req.user?.userId;
      
      if (!userId) {
        console.log('⚠️ No user ID in updateProfile, trying to get first user');
        const firstUser = await this.userProfileService.getFirstUserForTesting();
        if (firstUser) {
          console.log('✅ Using first user for update:', firstUser._id);
          return await this.userProfileService.updateProfile(firstUser._id.toString(), updateProfileDto);
        }
        throw new BadRequestException('No authenticated user found');
      }

      console.log('✅ Updating profile for user:', userId);
      console.log('📝 Update data:', updateProfileDto);
      
      const updatedProfile = await this.userProfileService.updateProfile(userId, updateProfileDto);
      console.log('✅ Profile updated successfully');
      return updatedProfile;
    } catch (error) {
      console.error('❌ Error in updateProfile:', error.message);
      console.error('❌ Error stack:', error.stack);
      console.error('❌ Full error:', JSON.stringify(error, null, 2));
      
      // If it's a validation error, provide details
      if (error.response?.message) {
        throw new BadRequestException(error.response.message);
      }
      
      throw new BadRequestException(`Failed to update profile: ${error.message}`);
    }
  }

  /**
   * Change password
   * POST /user/profile/change-password
   */
  @Post('change-password')
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @Request() req,
    @Body() changePasswordDto: ChangePasswordDto,
  ): Promise<{ message: string }> {
    const userId = req.user?.id || req.user?.userId;
    return this.userProfileService.changePassword(userId, changePasswordDto);
  }

  /**
   * Upload profile picture
   * POST /user/profile/upload-picture
   */
  @Post('upload-picture')
  @UseInterceptors(FileInterceptor('file'))
  async uploadProfilePicture(
    @Request() req,
    @UploadedFile() file: Express.Multer.File,
    @Body('type') type?: 'profile' | 'cover',
  ): Promise<ProfileResponseDto> {
    if (!file) {
      throw new BadRequestException('No file uploaded');
    }

    // Validate file type
    const allowedMimeTypes = ['image/jpeg', 'image/png', 'image/jpg', 'image/webp'];
    if (!allowedMimeTypes.includes(file.mimetype)) {
      throw new BadRequestException('Only image files (JPEG, PNG, WebP) are allowed');
    }

    // Validate file size (5MB max)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      throw new BadRequestException('File size must be less than 5MB');
    }

    const userId = req.user?.id || req.user?.userId;

    // TODO: Upload file to your storage service (S3, Cloudinary, etc.)
    // For now, we'll use a placeholder URL
    const imageUrl = `/uploads/profiles/${userId}/${file.filename}`;

    return this.userProfileService.uploadProfileImage(
      userId,
      imageUrl,
      type || 'profile',
    );
  }

  /**
   * Delete profile picture
   * DELETE /user/profile/picture/:type
   */
  @Delete('picture/:type')
  async deleteProfilePicture(
    @Request() req,
    @Param('type') type: 'profile' | 'cover',
  ): Promise<ProfileResponseDto> {
    const userId = req.user?.id || req.user?.userId;
    return this.userProfileService.deleteProfileImage(userId, type);
  }

  /**
   * Update user preferences
   * PUT /user/profile/preferences
   */
  @Put('preferences')
  async updatePreferences(
    @Request() req,
    @Body()
    preferences: {
      emailNotifications?: boolean;
      smsNotifications?: boolean;
      marketingEmails?: boolean;
      language?: string;
      timezone?: string;
    },
  ): Promise<ProfileResponseDto> {
    const userId = req.user?.id || req.user?.userId;
    return this.userProfileService.updatePreferences(userId, preferences);
  }

  /**
   * Get user activity summary
   * GET /user/profile/activity
   */
  @Get('activity')
  async getActivitySummary(@Request() req): Promise<any> {
    try {
      const userId = req.user?.id || req.user?.userId;

      if (!userId) {
        console.log('No user ID from auth for activity, trying to get first user for testing');
        const firstUser = await this.userProfileService.getFirstUserForTesting();
        if (firstUser) {
          console.log('Found first user for activity testing:', firstUser._id);
          return this.userProfileService.getActivitySummary(firstUser._id.toString());
        }
        throw new BadRequestException('No authenticated user and no test user found');
      }

      console.log('Getting activity for user ID:', userId);
      return this.userProfileService.getActivitySummary(userId);
    } catch (error) {
      console.error('Error in getActivitySummary:', error);
      throw error;
    }
  }

  /**
   * Deactivate account
   * POST /user/profile/deactivate
   */
  @Post('deactivate')
  @HttpCode(HttpStatus.OK)
  async deactivateAccount(@Request() req): Promise<{ message: string }> {
    const userId = req.user?.id || req.user?.userId;
    return this.userProfileService.deactivateAccount(userId);
  }

  /**
   * Reactivate account
   * POST /user/profile/reactivate
   */
  @Post('reactivate')
  @HttpCode(HttpStatus.OK)
  async reactivateAccount(@Request() req): Promise<{ message: string }> {
    const userId = req.user?.id || req.user?.userId;
    return this.userProfileService.reactivateAccount(userId);
  }
}
