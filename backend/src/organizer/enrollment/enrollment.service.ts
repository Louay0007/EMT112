import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Event, EventDocument } from '../../event/schemas/event.schema';
import { EnrollmentForm, EnrollmentFormDocument } from './schemas/enrollment-form.schema';
import { EnrollmentField, EnrollmentFieldDocument } from './schemas/enrollment-field.schema';
import { EnrollmentSubmission, EnrollmentSubmissionDocument } from './schemas/enrollment-submission.schema';
import { PaymentMethod, PaymentMethodDocument } from './schemas/payment-method.schema';

@Injectable()
export class EnrollmentService {
  constructor(
    @InjectModel(Event.name) private eventModel: Model<EventDocument>,
    @InjectModel(EnrollmentForm.name) private enrollmentFormModel: Model<EnrollmentFormDocument>,
    @InjectModel(EnrollmentField.name) private enrollmentFieldModel: Model<EnrollmentFieldDocument>,
    @InjectModel(EnrollmentSubmission.name) private enrollmentSubmissionModel: Model<EnrollmentSubmissionDocument>,
    @InjectModel(PaymentMethod.name) private paymentMethodModel: Model<PaymentMethodDocument>,
  ) {}

  private async resolveEventObjectId(eventIdentifier: string): Promise<Types.ObjectId> {
    // If it's a valid ObjectId, verify the event exists
    if (Types.ObjectId.isValid(eventIdentifier)) {
      const objectId = new Types.ObjectId(eventIdentifier);
      const event = await this.eventModel.findById(objectId).exec();
      if (event) return objectId;
    }

    // Try lookup by slug / numeric ids
    const searchConditions: any[] = [{ slug: eventIdentifier }];
    const numericId = parseInt(eventIdentifier, 10);
    if (!isNaN(numericId)) {
      searchConditions.push({ id: numericId });
      searchConditions.push({ seriesId: numericId });
    }

    const eventByAlt = await this.eventModel.findOne({ $or: searchConditions }).exec();
    if (!eventByAlt) {
      throw new NotFoundException('Event not found');
    }
    return eventByAlt._id as Types.ObjectId;
  }

  private async tryResolveEventObjectId(eventIdentifier: string): Promise<Types.ObjectId | null> {
    if (Types.ObjectId.isValid(eventIdentifier)) {
      const objectId = new Types.ObjectId(eventIdentifier);
      const event = await this.eventModel.findById(objectId).exec();
      if (event) return objectId;
    }

    const searchConditions: any[] = [{ slug: eventIdentifier }];
    const numericId = parseInt(eventIdentifier, 10);
    if (!isNaN(numericId)) {
      searchConditions.push({ id: numericId });
      searchConditions.push({ seriesId: numericId });
    }

    const eventByAlt = await this.eventModel.findOne({ $or: searchConditions }).exec();
    return eventByAlt ? (eventByAlt._id as Types.ObjectId) : null;
  }

  async createEnrollmentForm(eventId: string, formData: any) {
    const eventObjectId = await this.resolveEventObjectId(eventId);

    const form = await this.enrollmentFormModel.findOneAndUpdate(
      { eventId: eventObjectId },
      { eventId: eventObjectId },
      { upsert: true, new: true }
    ).exec();

    // Clear existing fields and payment methods
    await this.enrollmentFieldModel.deleteMany({ formId: form._id }).exec();
    await this.paymentMethodModel.deleteMany({ formId: form._id }).exec();

    // Create new fields
    if (formData.fields && formData.fields.length > 0) {
      const createdFields = await this.enrollmentFieldModel.insertMany(
        formData.fields.map((field: any) => ({
          formId: form._id,
          ...field,
        }))
      );
      // Persist references for public population
      (form as any).fieldIds = createdFields.map((f: any) => f._id);
    } else {
      (form as any).fieldIds = [];
    }

    // Create new payment methods
    if (formData.paymentMethods && formData.paymentMethods.length > 0) {
      const createdMethods = await this.paymentMethodModel.insertMany(
        formData.paymentMethods.map((method: any) => ({
          formId: form._id,
          ...method,
        }))
      );
      (form as any).paymentMethodIds = createdMethods.map((m: any) => m._id);
    } else {
      (form as any).paymentMethodIds = [];
    }

    // Enabled flag (default true unless explicitly provided)
    if (typeof formData.enabled === 'boolean') {
      (form as any).enabled = formData.enabled;
    } else if (typeof (form as any).enabled !== 'boolean') {
      (form as any).enabled = true;
    }

    await form.save();
    return form;
  }

  async setEnrollmentEnabled(eventId: string, enabled: boolean) {
    const eventObjectId = await this.resolveEventObjectId(eventId);
    const form = await this.enrollmentFormModel.findOneAndUpdate(
      { eventId: eventObjectId },
      { $set: { enabled } },
      { new: true }
    ).exec();
    return form;
  }

  async getEnrollmentForm(eventId: string) {
    const eventObjectId = await this.tryResolveEventObjectId(eventId);
    if (!eventObjectId) {
      // Gracefully return null so the frontend can start fresh
      return null;
    }

    return this.enrollmentFormModel.findOne({ eventId: eventObjectId })
      .populate('fieldIds')
      .populate('paymentMethodIds')
      .exec();
  }

  async getEnrollmentSubmissions(eventId: string) {
    const eventObjectId = await this.tryResolveEventObjectId(eventId);
    if (!eventObjectId) {
      return [];
    }

    const form = await this.enrollmentFormModel.findOne({ eventId: eventObjectId }).exec();
    if (!form) {
      // Gracefully return empty submissions when no form exists yet
      return [];
    }

    return this.enrollmentSubmissionModel.find({ formId: form._id })
      .populate('userId', 'name email photo organization title')
      .populate('registrationId', 'status checkedIn checkedInAt')
      .sort({ createdAt: -1 })
      .exec();
  }

  async getEnrollmentStats(eventId: string) {
    const eventObjectId = await this.tryResolveEventObjectId(eventId);
    if (!eventObjectId) {
      return { totalSubmissions: 0, submissions: [] };
    }

    const form = await this.enrollmentFormModel.findOne({ eventId: eventObjectId }).exec();
    if (!form) {
      return { totalSubmissions: 0, submissions: [] };
    }

    const [totalSubmissions, submissions] = await Promise.all([
      this.enrollmentSubmissionModel.countDocuments({ formId: form._id }).exec(),
      this.enrollmentSubmissionModel.find({ formId: form._id })
        .populate('userId', 'name email')
        .exec(),
    ]);

    return {
      totalSubmissions,
      submissions,
    };
  }
}