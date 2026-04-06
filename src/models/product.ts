import mongoose, { Document } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class Product extends Document {
  @Prop({ required: true, trim: true })
  productName: string;

  @Prop({ required: true, trim: true })
  description: string;

  @Prop({ required: true, trim: true })
  price: number;

  @Prop({ required: true })
  initialStock: number;

  @Prop({ default: true })
  isAvailable: boolean;

  @Prop({ type: mongoose.Schema.Types.ObjectId, required: false, ref: 'Vendor' })
  vendorId: string;
}

export const ProductSchema = SchemaFactory.createForClass(Product);
