import { IsString, IsNotEmpty } from 'class-validator';

export class CreateVendorDto {
  @IsString()
  @IsNotEmpty()
  businessName: string;

  @IsString()
  @IsNotEmpty()
  businessTitle: string;

  @IsString()
  @IsNotEmpty()
  vendorLocation: string;
}
