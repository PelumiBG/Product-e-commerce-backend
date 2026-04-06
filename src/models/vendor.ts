import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';
import { User } from './users';

@Schema({ timestamps: true })
export class Vendor extends Document {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true,
  })
  userId: string;

  @Prop({ required: true, trim: true })
  businessName: string;

  @Prop({ required: true, trim: true })
  businessTitle: string;

  @Prop({ required: true, trim: true })
  vendorLocation: string;

  @Prop({ required: false, default: true })
  isApproved: boolean;
}

export const VendorSchema = SchemaFactory.createForClass(Vendor);
