import {IsEmail, IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { PaymentMethod } from 'src/enums/payment-enum';

export class CreatePaymentDto {
    @IsString()
    @IsNotEmpty()
    orderId: string;

    @IsNumber()
    @Min(0)
    amount: number;

    @IsString()
    @IsOptional()
    currency?: string = 'NGN';

    @IsEnum(PaymentMethod)
    paymentmethod: PaymentMethod;

    @IsString()
    @IsOptional()
    userId?: string;

    @IsEmail()
    @IsNotEmpty()
    email: string;

    @IsString()
    @IsOptional()
    references?: string;
}
