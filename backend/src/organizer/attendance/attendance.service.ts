import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Event, EventDocument } from '../../event/schemas/event.schema';
import { Registration, RegistrationDocument } from '../../event-registration/schemas/registration.schema';
import { AttendanceRecord, AttendanceRecordDocument } from './schemas/attendance-record.schema';
import { RegistrationService } from '../../event-registration/registration.service';
import { QrCodeService } from '../../common/services/qr-code.service';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(Registration.name) private registrationModel: Model<RegistrationDocument>,
    @InjectModel(AttendanceRecord.name) private attendanceRecordModel: Model<AttendanceRecordDocument>,
    private readonly registrationService: RegistrationService,
    private readonly qrCodeService: QrCodeService,
  ) {}

  async checkIn(eventId: string, userId: string, method: string = 'manual') {
    const event = await this.eventModel.findById(eventId).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    const registration = await this.registrationModel.findOne({
      eventId,
      userId
    }).exec();
    
    if (!registration) {
      throw new NotFoundException('Registration not found');
    }

    const attendanceRecord = await this.attendanceRecordModel.findOneAndUpdate(
      { eventId, userId },
      {
        eventId,
        userId,
        checkInAt: new Date(),
        method,
      },
      { upsert: true, new: true }
    ).exec();

    return attendanceRecord;
  }

  async checkOut(eventId: string, userId: string) {
    const event = await this.eventModel.findById(eventId).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return this.attendanceRecordModel.findOneAndUpdate(
      { eventId, userId },
      { checkOutAt: new Date() },
      { new: true }
    ).exec();
  }

  async getAttendanceRecords(eventId: string) {
    const event = await this.eventModel.findById(eventId).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    console.log('Getting attendance records for eventId:', eventId);

    // Try multiple eventId formats to handle ObjectId vs string mismatches
    const eventObjectId = Types.ObjectId.isValid(eventId) ? new Types.ObjectId(eventId) : null;
    
    const eventQuery = eventObjectId 
      ? { $or: [{ eventId: eventId }, { eventId: eventObjectId }] }
      : { eventId: eventId };

    console.log('Using event query for records:', eventQuery);

    const records = await this.attendanceRecordModel.find(eventQuery)
      .populate('userId', 'name email')
      .sort({ checkInAt: -1 }) // Sort by check-in time, most recent first
      .exec();

    console.log('Found attendance records:', records.length);
    return records;
  }

  async getAttendanceStats(eventId: string) {
    const event = await this.eventModel.findById(eventId).exec();
    
    if (!event) {
      throw new NotFoundException('Event not found');
    }

    console.log('Getting attendance stats for eventId:', eventId);

    // Try multiple eventId formats to handle ObjectId vs string mismatches
    const eventObjectId = Types.ObjectId.isValid(eventId) ? new Types.ObjectId(eventId) : null;
    
    const eventQuery = eventObjectId 
      ? { $or: [{ eventId: eventId }, { eventId: eventObjectId }] }
      : { eventId: eventId };

    console.log('Using event query:', eventQuery);

    const [totalRegistrations, checkedIn, checkedOut] = await Promise.all([
      this.registrationModel.countDocuments(eventQuery).exec(),
      this.attendanceRecordModel.countDocuments({ 
        ...eventQuery,
        checkInAt: { $exists: true } 
      }).exec(),
      this.attendanceRecordModel.countDocuments({ 
        ...eventQuery,
        checkOutAt: { $exists: true } 
      }).exec(),
    ]);

    console.log('Attendance stats results:', {
      totalRegistrations,
      checkedIn,
      checkedOut,
      eventId
    });

    return {
      totalRegistrations,
      checkedIn,
      checkedOut,
      attendanceRate: totalRegistrations > 0 ? (checkedIn / totalRegistrations) * 100 : 0,
    };
  }

  /**
   * QR Code Check-in method
   */
  async qrCheckIn(eventId: string, qrCode: string): Promise<{
    success: boolean;
    message: string;
    registration?: any;
    attendanceRecord?: any;
  }> {
    // Validate QR code format
    if (!this.qrCodeService.validateCheckinCode(qrCode)) {
      return {
        success: false,
        message: 'Invalid QR code format'
      };
    }

    console.log('Processing QR check-in for code:', qrCode, 'eventId:', eventId);

    // Look up registration by QR code (new 8-character approach)
    const eventObjectId = Types.ObjectId.isValid(eventId) ? new Types.ObjectId(eventId) : null;
    const eventQuery = eventObjectId 
      ? { $or: [{ eventId: eventId }, { eventId: eventObjectId }] }
      : { eventId: eventId };

    const registration = await this.registrationModel.findOne({
      ...eventQuery,
      qrCheckinCode: qrCode,
      status: 'CONFIRMED'
    }).populate('userId', 'name email').exec();

    if (!registration) {
      return {
        success: false,
        message: 'QR code not found or registration not confirmed'
      };
    }

    console.log('Found registration for QR code:', registration.userId);

    // Check if already checked in
    const existingAttendance = await this.attendanceRecordModel.findOne({
      eventId: registration.eventId,
      userId: registration.userId
    }).exec();

    if (existingAttendance && existingAttendance.checkInAt) {
      return {
        success: false,
        message: 'User is already checked in',
        registration: {
          userId: registration.userId,
          eventId: registration.eventId,
          status: registration.status,
          checkedIn: registration.checkedIn,
          checkedInAt: registration.checkedInAt
        }
      };
    }

    // Perform check-in
    const attendanceRecord = await this.attendanceRecordModel.findOneAndUpdate(
      { eventId: registration.eventId, userId: registration.userId },
      {
        eventId: registration.eventId,
        userId: registration.userId,
        checkInAt: new Date(),
        method: 'qr-code',
      },
      { upsert: true, new: true }
    ).populate('userId', 'name email').exec();

    // Update registration to mark as checked in
    await this.registrationModel.findByIdAndUpdate(
      registration._id,
      {
        checkedIn: true,
        checkedInAt: new Date(),
      }
    ).exec();

    return {
      success: true,
      message: 'Successfully checked in',
      registration: {
        userId: registration.userId,
        eventId: registration.eventId,
        status: registration.status,
        checkedIn: true,
        checkedInAt: new Date()
      },
      attendanceRecord: {
        id: attendanceRecord._id,
        checkInAt: attendanceRecord.checkInAt,
        method: attendanceRecord.method,
        user: attendanceRecord.userId
      }
    };
  }
}