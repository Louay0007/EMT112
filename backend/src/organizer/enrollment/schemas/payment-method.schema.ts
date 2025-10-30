import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type PaymentMethodDocument = PaymentMethod & Document;

@Schema({ timestamps: true })
export class PaymentMethod {
  @Prop({ type: Types.ObjectId, ref: 'EnrollmentForm', required: true })
  formId: Types.ObjectId;

  @Prop({ required: true })
  type: string;

  @Prop({ required: true })
  details: string;
}

export const PaymentMethodSchema = SchemaFactory.createForClass(PaymentMethod);


