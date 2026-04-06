import { IsBoolean, IsNumber, IsString } from 'class-validator';

export class InventoryResponseDto {
  @IsString()
  _id: string;

  @IsString()
  productId: string;

  @IsNumber()
  quantity: number;

  @IsBoolean()
  inStock: boolean;
}
