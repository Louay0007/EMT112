import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from './schemas/user.schema';
import { CreateUserDto, UpdateUserDto } from './dto/user.dto';
import { UserRole } from '../common/enums/user-role.enum';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findOrganizers() {
    return this.userModel.find(
      { role: UserRole.ORGANIZER },
      {
        _id: 1,
        name: 1,
        email: 1,
        bio: 1,
        organization: 1,
        title: 1,
        photo: 1,
      }
    ).sort({ name: 1 }).exec();
  }

  async getUserById(id: string) {
    const user = await this.userModel.findById(id, {
      _id: 1,
      email: 1,
      name: 1,
      role: 1,
      isEmailVerified: 1,
      bio: 1,
      organization: 1,
      title: 1,
      photo: 1,
      createdAt: 1,
      updatedAt: 1,
    }).exec();

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async getUserEvents(id: string) {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // TODO: Implement when Event schema is ready
    // For now, return empty array
    return [];
    
    // return this.eventModel.find({
    //   organizerIds: id
    // }).populate('organizers').sort({ date: -1 }).exec();
  }

  async create(createUserDto: CreateUserDto) {
    const { email, password, name, role = UserRole.USER, ...otherData } = createUserDto;

    // Check if user already exists
    const existingUser = await this.userModel.findOne({ email }).exec();

    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await this.userModel.create({
      email,
      password: hashedPassword,
      name,
      role,
      isEmailVerified: true, // Admin-created users are verified by default
      ...otherData,
    });

    return {
      _id: user._id,
      email: user.email,
      name: user.name,
      role: user.role,
      isEmailVerified: user.isEmailVerified,
      bio: user.bio,
      organization: user.organization,
      title: user.title,
      photo: user.photo,
      createdAt: (user as any).createdAt,
      updatedAt: (user as any).updatedAt,
    };
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException('User not found');
    }

    // Check email uniqueness if email is being updated
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existingUser = await this.userModel.findOne({ email: updateUserDto.email }).exec();
      if (existingUser) {
        throw new ConflictException('Email is already in use');
      }
    }

    const updatedUser = await this.userModel.findByIdAndUpdate(
      id,
      updateUserDto,
      { new: true, select: '_id email name role isEmailVerified bio organization title photo updatedAt' }
    ).exec();

    return updatedUser;
  }

  async delete(id: string): Promise<void> {
    const user = await this.userModel.findById(id).exec();
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    // If user is an organizer, we'll need to handle event deletion when Event schema is ready
    // For now, just delete the user
    if (user.role === UserRole.ORGANIZER) {
      // TODO: Delete related events when Event schema is ready
      // await this.eventModel.deleteMany({ organizerIds: id });
    }

    await this.userModel.findByIdAndDelete(id).exec();
    return;
  }

  async getAllUsers() {
    return this.userModel.find({}, {
      _id: 1,
      email: 1,
      name: 1,
      role: 1,
      isEmailVerified: 1,
      bio: 1,
      organization: 1,
      title: 1,
      photo: 1,
      createdAt: 1,
      updatedAt: 1,
    }).sort({ createdAt: -1 }).exec();
  }

  async getSpeakers() {
    return this.userModel.find(
      { role: UserRole.SPEAKER },
      {
        _id: 1,
        name: 1,
        email: 1,
        bio: 1,
        organization: 1,
        title: 1,
        photo: 1,
      }
    ).sort({ name: 1 }).exec();
  }
}
