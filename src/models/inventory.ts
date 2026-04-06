import { Schema, SchemaFactory, Prop } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Inventory extends Document {
  @Prop({
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Product',
    required: true,
    unique: true,
  })
  productId: string;

  @Prop({ required: true, default: 0 })
  quantity: number;

  @Prop({ default: true })
  inStock: boolean;
}
export const InventorySchema = SchemaFactory.createForClass(Inventory);
