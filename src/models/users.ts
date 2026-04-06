import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import mongoose, { Document } from 'mongoose';

@Schema({ timestamps: true })
export class User extends Document {
  @Prop({ required: true, trim: true })
  email: string;

  @Prop({ required: true, trim: true, unique: true })
  name: string;

  @Prop({ required: true, unique: true, minlength: 6 })
  password: string;

  @Prop({ required: true, unique: true, minlength: 6 })
  phone: string;

  @Prop({ required: true, enum: ['Vendor', 'User'], default: 'User' })
  role: string;
}

export const UserSchema = SchemaFactory.createForClass(User);
