import {IsEnum, IsNotEmpty, IsNumber, IsOptional, IsString, Min} from 'class-validator';
import { OrderStatus } from 'src/enums/order-enum';

export class CreateOrderDto {
    @IsString()
    @IsNotEmpty()
    productId: string;

    @IsNumber()
    @Min(1)
    quantity: number;

    @IsString()
    @IsNotEmpty()
    userId: string;

    @IsEnum(OrderStatus)
    @IsOptional()
    status?: OrderStatus = OrderStatus.PENDING;
}
