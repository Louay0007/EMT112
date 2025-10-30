import { Injectable, UnauthorizedException, BadRequestException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import { User, UserDocument } from './schemas/user.schema';
import { RegisterDto, LoginDto } from './dto/auth.dto';
import { UserRole } from '../common/enums/user-role.enum';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  // Internal verification flow; no email sending

  async register(registerDto: RegisterDto) {
    try {
      const { email, password, name, gender, branch, role } = registerDto;
      
      
      // Validate input parameters
      if (!email || !password || !name) {
        throw new BadRequestException('Email, password, and name are required');
      }

      // Validate password strength
      if (password.length < 6) {
        throw new BadRequestException('Password must be at least 6 characters long');
      }
      
      const existingUser = await this.userModel.findOne({ email }).exec();
      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }

      const user = new this.userModel({
        email,
        password: await bcrypt.hash(password, 10),
        name,
        gender,
        branch,
        role: role || UserRole.USER,
        isEmailVerified: false,
      });
      await user.save();


      return this.generateToken({
        id: user._id.toString(),
        email: user.email,
        name: user.name,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      });
    } catch (err) {
      console.error('Registration error:', err);
      throw err;
    }
  }

  async login(loginDto: LoginDto) {
    const { email, password } = loginDto;

    // Validate input parameters
    if (!email || !password) {
      throw new BadRequestException('Email and password are required');
    }

    const user = await this.userModel.findOne({ email }).exec();

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check if user has a password (in case of data inconsistency)
    // Handle both 'password' and 'passwordHash' field names for backward compatibility
    const userPassword = user.password || (user as any).passwordHash;
    if (!userPassword) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const isPasswordValid = await bcrypt.compare(password, userPassword);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Email verification disabled; allow login without checking isEmailVerified

    return this.generateToken({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
    });
  }

  generateToken(user: {
    id: string;
    email: string;
    role: string;
    name: string;
    isEmailVerified?: boolean;
  }) {
    const payload = {
      id: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const accessToken = this.jwtService.sign(payload, {
      secret: process.env.JWT_SECRET,
      expiresIn: '3h',
    });

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isEmailVerified: user.isEmailVerified,
      },
    };
  }

  async forgotPassword(email: string) {
    const user = await this.userModel.findOne({ email }).exec();
    if (user) {
      const resetToken = crypto.randomBytes(32).toString('hex');
      const resetTokenExpires = new Date(Date.now() + 3600000); // 1 hour

      await this.userModel.findByIdAndUpdate(user._id, {
        resetPasswordToken: resetToken,
        resetPasswordExpires: resetTokenExpires,
      }).exec();

      // Internal reset: do not send email; return token to client
      return { resetToken };
    }
    // Do not leak existence; still return OK without token
    return { resetToken: undefined } as { resetToken: string | undefined };
  }

  async resetPassword(token: string, newPassword: string) {
    const user = await this.userModel.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    }).exec();

    if (!user) {
      throw new BadRequestException('Invalid or expired reset token');
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await this.userModel.findByIdAndUpdate(user._id, {
      password: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    }).exec();

    // Return empty response instead of message
    return;
  }

  // Email verification disabled; no verify/resend flows

  // Utility method to check and fix users with missing passwords
  async checkAndFixUsersWithMissingPasswords() {
    const usersWithMissingPasswords = await this.userModel.find({
      $and: [
        {
          $or: [
            { password: { $exists: false } },
            { password: null },
            { password: '' }
          ]
        },
        {
          $or: [
            { passwordHash: { $exists: false } },
            { passwordHash: null },
            { passwordHash: '' }
          ]
        }
      ]
    }).exec();

    if (usersWithMissingPasswords.length > 0) {
      console.warn(`Found ${usersWithMissingPasswords.length} users with missing passwords. These users need to reset their passwords.`);
      
      // You could implement a password reset flow here or delete these users
      // For now, we'll just log them
      usersWithMissingPasswords.forEach(user => {
        console.warn(`User ${user.email} (ID: ${user._id}) has missing password`);
      });
    }

    return usersWithMissingPasswords;
  }

  // Debug method to get user data
  async getUserData(email: string) {
    const user = await this.userModel.findOne({ email }).exec();
    if (!user) {
      return { error: 'User not found' };
    }
    
    // Return user data without sensitive information
    const userData = user.toObject();
    delete userData.password;
    delete userData.passwordHash;
    delete userData.resetPasswordToken;
    delete userData.resetPasswordExpires;
    
    return {
      ...userData,
      hasPassword: !!user.password,
      hasPasswordHash: !!(user as any).passwordHash,
      passwordField: user.password ? 'password' : 'passwordHash'
    };
  }
}
// (duplicate legacy functions removed; email helpers are now private class methods above)
