import {
  BadRequestException,
  Body,
  Controller,
  Post,
  UseGuards,
  ValidationPipe,
  Param,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateVendorDto } from 'src/dto/create-vendor.dto';
import { JwtAuthGuard } from 'src/guards/jwt.guards';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('/:userId/register')
  @UseGuards(JwtAuthGuard)
  async register(
    @Param('userId') userId: string,
    @Body(new ValidationPipe()) createVendorDto: CreateVendorDto,
  ) {
    try {
      return await this.usersService.create(userId, createVendorDto);
    } catch (err: any) {
      throw new BadRequestException(err.message);
    }
  }
}
