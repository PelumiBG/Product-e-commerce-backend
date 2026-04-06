import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateProductDto } from 'src/dto/createproduct.dto';
import { InventoryService } from '../inventory/inventory.service';
import { Product } from 'src/models/product';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name) private productModel: Model<Product>,
    private inventoryService: InventoryService,
  ) {}

  async createProduct(vendorId: string, createProductDto: CreateProductDto) {
    const product = await this.productModel.create({
      ...createProductDto,
      vendorId,
    });

    await this.inventoryService.setStock(
      product._id.toString(),
      createProductDto.initialStock ?? 0,
    );

    return product;
  }

  async getProduct(productId: string) {
    const product = await this.productModel
      .findById(productId)
      .populate('vendorId', 'name');

    if (!product) {
      throw new NotFoundException("Can't find Product");
    }

    const inventory = await this.inventoryService.getInventory(productId);

    return {
      ...product.toObject(),
      inStock: inventory?.inStock ?? false,
      quantity: inventory?.quantity ?? 0,
    };
  }

  // vendor are allowed to delete their own product
  async deleteProduct(productId: string, vendorId: string) {
    const product = await this.productModel.findOne({
      _id: productId,
      vendorId: vendorId,
    });

    if (!product) {
      throw new NotFoundException('Product ID not found');
    }

    product.isAvailable = false;

    return product.save();
  }
}
