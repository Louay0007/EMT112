import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type EnrollmentFieldDocument = EnrollmentField & Document;

@Schema({ timestamps: true })
export class EnrollmentField {
  @Prop({ type: Types.ObjectId, ref: 'EnrollmentForm', required: true })
  formId: Types.ObjectId;

  @Prop({ required: true })
  label: string;

  @Prop({ required: true })
  type: string;

  @Prop({ required: true })
  required: boolean;

  @Prop()
  options: string;

  @Prop()
  icon: string;
}

export const EnrollmentFieldSchema = SchemaFactory.createForClass(EnrollmentField);



















