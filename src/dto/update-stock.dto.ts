import { IsEnum, IsNumber, IsOptional, Min } from 'class-validator';

export enum StockOperation {
  ADD = 'add',
  SUBTRACT = 'subtract',
}

export class UpdateStockDto {
  @IsNumber()
  @Min(0)
  quantity: number;

  @IsOptional()
  @IsEnum(StockOperation)
  operation?: StockOperation;
}
