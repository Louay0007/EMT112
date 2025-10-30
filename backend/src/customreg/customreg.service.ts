import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { AuthService } from '../auth/auth.service';
import { RegisterDto } from '../auth/dto/auth.dto';
import { UserRole } from '../common/enums/user-role.enum';
import { OrganizerRegistration, OrganizerRegistrationDocument } from './schemas/organizer-registration.schema';
import { SpeakerRegistration, SpeakerRegistrationDocument } from './schemas/speaker-registration.schema';
import { OrganizerRegistrationDto, SpeakerRegistrationDto } from './dto/registration.dto';
import { User, UserDocument } from '../user/schemas/user.schema';
import { SpeakerProfile, SpeakerProfileDocument } from '../speaker/schemas/speaker-profile.schema';

@Injectable()
export class CustomRegService {
  constructor(
    @InjectModel(OrganizerRegistration.name) private organizerRegistrationModel: Model<OrganizerRegistrationDocument>,
    @InjectModel(SpeakerRegistration.name) private speakerRegistrationModel: Model<SpeakerRegistrationDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(SpeakerProfile.name) private speakerProfileModel: Model<SpeakerProfileDocument>,
    private readonly authService: AuthService,
  ) {}

  async registerOrganizer(dto: OrganizerRegistrationDto) {
    // Check if email already exists
    const existingRegistration = await this.organizerRegistrationModel.findOne({ 
      email: dto.email 
    }).exec();
    
    if (existingRegistration) {
      throw new ConflictException('An organizer registration with this email already exists');
    }

    // Create new registration with all fields
    const registration = await this.organizerRegistrationModel.create({
      name: dto.name,
      title: dto.title,
      email: dto.email,
      password: dto.password,
      location: dto.location,
      mobilePhone: dto.mobilePhone,
      bio: dto.bio || '',
      logoUrl: dto.logoUrl || '',
      bannerUrl: dto.bannerUrl || '',
      achievements: dto.achievements || [],
      facebookLink: dto.facebookLink || '',
      instagramLink: dto.instagramLink || '',
      websiteLink: dto.websiteLink || '',
      status: 'PENDING'
    });

    return registration;
  }

  async registerSpeaker(dto: SpeakerRegistrationDto) {
    // Check if email already exists
    const existingRegistration = await this.speakerRegistrationModel.findOne({ 
      email: dto.email 
    }).exec();
    
    if (existingRegistration) {
      throw new ConflictException('A speaker registration with this email already exists');
    }

    // Create new registration with all fields
    const registration = await this.speakerRegistrationModel.create({
      fullName: dto.fullName,
      email: dto.email,
      password: dto.password,
      title: dto.title,
      organization: dto.organization,
      location: dto.location || '',
      website: dto.website || '',
      photo: dto.photo || '',
      bio: dto.bio,
      expertise: dto.expertise || [],
      topics: dto.topics || [],
      achievements: dto.achievements || [],
      awards: dto.awards || [],
      profession: dto.profession || dto.title, // Fallback to title
      trainingCertificationsLink: dto.trainingCertificationsLink || '',
      status: 'PENDING'
    });

    return registration;
  }

  async getPending() {
    const organizers = await this.organizerRegistrationModel
      .find({ status: 'PENDING' })
      .select('name title email location mobilePhone bio logoUrl bannerUrl achievements facebookLink instagramLink websiteLink createdAt')
      .sort({ createdAt: -1 })
      .exec();
      
    const speakers = await this.speakerRegistrationModel
      .find({ status: 'PENDING' })
      .select('fullName email profession bio trainingCertificationsLink createdAt')
      .sort({ createdAt: -1 })
      .exec();

    return {
      organizers,
      speakers,
      counts: {
        organizers: organizers.length,
        speakers: speakers.length,
        total: organizers.length + speakers.length
      }
    };
  }

  async getOrganizerRegistrationById(id: string) {
    const registration = await this.organizerRegistrationModel.findById(id).exec();
    if (!registration) {
      throw new NotFoundException('Organizer registration not found');
    }
    return registration;
  }

  async getAllRegistrations() {
    const organizers = await this.organizerRegistrationModel
      .find()
      .select('name title email location mobilePhone status createdAt')
      .sort({ createdAt: -1 })
      .exec();
      
    const speakers = await this.speakerRegistrationModel
      .find()
      .select('fullName email profession status createdAt')
      .sort({ createdAt: -1 })
      .exec();

    return {
      organizers,
      speakers,
      counts: {
        organizers: organizers.length,
        speakers: speakers.length,
        total: organizers.length + speakers.length
      }
    };
  }

  async acceptOrganizer(id: string) {
    const regDoc = await this.organizerRegistrationModel.findById(id);
    if (!regDoc) throw new NotFoundException('Registration not found');

    const userData: RegisterDto = {
      email: regDoc.email,
      password: regDoc.password,
      name: regDoc.name,
      role: UserRole.ORGANIZER,
      gender: 'male',
      branch: '',
    };

    const userResult = await this.authService.register(userData);

    // Find the newly created user by email and update with all registration profile data
    const updatedUser = await this.userModel.findOneAndUpdate(
      { email: regDoc.email },
      {
        $set: {
          title: regDoc.title,
          phone: regDoc.mobilePhone,
          city: regDoc.location,
          bio: regDoc.bio || '',
          photo: regDoc.logoUrl || '',
          websiteUrl: regDoc.websiteLink || '',
          // Note: bannerUrl, facebookLink, instagramLink, and achievements
          // are stored in the registration but may need to be added to User schema
          // if they don't exist yet
        }
      },
      { new: true }
    ).exec();

    await this.organizerRegistrationModel.findByIdAndUpdate(id, { status: 'ACCEPTED' });

    return { user: updatedUser, registrationUpdated: true };
  }

  async rejectOrganizer(id: string) {
    return this.organizerRegistrationModel.findByIdAndUpdate(
      id,
      { status: 'REJECTED' },
      { new: true }
    ).exec();
  }

  async acceptSpeaker(id: string) {
    const regDoc = await this.speakerRegistrationModel.findById(id);
    if (!regDoc) throw new NotFoundException('Registration not found');

    const userData: RegisterDto = {
      email: regDoc.email,
      password: regDoc.password,
      name: regDoc.fullName,
      role: UserRole.SPEAKER,
      gender: 'male',
      branch: '',
    };

    const userResult = await this.authService.register(userData);

    // Find the newly created user by email to get the userId
    const newUser = await this.userModel.findOne({ email: regDoc.email }).exec();
    if (!newUser) throw new NotFoundException('Created user not found');

    // Create complete speaker profile with all registration data
    await this.speakerProfileModel.create({
      userId: newUser._id,
      name: regDoc.fullName,
      title: regDoc.title,
      organization: regDoc.organization,
      location: regDoc.location || '',
      email: regDoc.email,
      website: regDoc.website || '',
      photo: regDoc.photo || '',
      bio: regDoc.bio,
      expertise: regDoc.expertise || [],
      topics: regDoc.topics || [],
      achievements: regDoc.achievements || [],
      awards: regDoc.awards || [],
    });

    await this.speakerRegistrationModel.findByIdAndUpdate(id, { status: 'ACCEPTED' });

    return { user: userResult.user, registrationUpdated: true, profileCreated: true };
  }

  async rejectSpeaker(id: string) {
    return this.speakerRegistrationModel.findByIdAndUpdate(
      id,
      { status: 'REJECTED' },
      { new: true }
    ).exec();
  }
}
