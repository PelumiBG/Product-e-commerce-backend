import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Post,
  UseGuards,
  ValidationPipe,
  Req,
  Param
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from 'src/dto/createproduct.dto';
import { Product } from 'src/models/product';
import { JwtAuthGuard } from 'src/guards/jwt.guards';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}
  
  @Post('create')
  @HttpCode(201)
  @UseGuards(JwtAuthGuard)
  async create(
    @Req() req,
    @Body(new ValidationPipe()) createProductDto: CreateProductDto,
  ): Promise<Product> {
    try {
      return this.productService.createProduct(req.user.id, createProductDto);
    } catch (err: any) {
      throw new BadRequestException(err);
    }
  }

  @Get(':id')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  async getProduct(
    @Param('id') productId: string): Promise<any> {
    try {
      const product = await this.productService.getProduct(productId);

      return {
        success: true,
        message: 'Product Fetched successfully',
        ...product,
      };
    } catch (err: any) {
      throw new BadRequestException(err);
    }
  }

  @Delete(':id')
  @HttpCode(200)
  @UseGuards(JwtAuthGuard)
  async deleteProduct(
    @Req() req,
    @Param('id') productId: string): Promise<any> {
    try {
      const product = await this.productService.deleteProduct(
        req.user.id,
        productId,
      );

      return {
        success: true,
        ...product,
      };
    } catch (err: any) {
      throw new BadRequestException(err);
    }
  }
}
