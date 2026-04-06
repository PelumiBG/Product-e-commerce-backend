import { BadRequestException, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateVendorDto } from 'src/dto/create-vendor.dto';
import { Vendor } from 'src/models/vendor';
import { User } from 'src/models/users';

@Injectable()
export class UsersService {
  constructor(@InjectModel(Vendor.name) private vendorModel: Model<Vendor>) {}

  async create(userId: string, createVendorDto: CreateVendorDto) {
    const exist = await this.vendorModel.findOne({ userId });

    if (exist) {
      throw new BadRequestException('You already have a business registered');
    }

    const vendor = await this.vendorModel.create({
      ...createVendorDto,
      userId,
    });

    return vendor;
  }
}
