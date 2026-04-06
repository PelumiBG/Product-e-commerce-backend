import {
  ConflictException,
  Injectable,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EventEmitter2 } from 'eventemitter2';
import { Inventory } from 'src/models/inventory';
import { UpdateStockDto, StockOperation } from 'src/dto/update-stock.dto';
import { InventoryResponseDto } from 'src/dto/inventory-response.dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectModel(Inventory.name) private inventoryModel: Model<Inventory>,
    @Inject(EventEmitter2) private eventEmitter: EventEmitter2,
  ) {}

  async checkAvailability(productId: string, quantity: number,): Promise<InventoryResponseDto> {
    const inventory = await this.inventoryModel.findOne({ productId });
    if (!inventory || inventory.quantity < quantity) {
      throw new ConflictException(
        `Insufficient stock for product ${productId}`,
      );
    }

    return this.toInventoryResponseDto(inventory);
  }

  async getInventory(productId: string): Promise<InventoryResponseDto | null> {
    const inventory = await this.inventoryModel.findOne({ productId }).lean();
    return inventory ? this.toInventoryResponseDto(inventory) : null;
  }

  async updateStock(productId: string, dto: UpdateStockDto): Promise<InventoryResponseDto> {
    const inventory = await this.inventoryModel.findOne({ productId });

    if (!inventory) {
      throw new NotFoundException(
        `Inventory for product ${productId} not found`,
      );
    }

    const { quantity, operation = StockOperation.ADD } = dto;
    let newQuantity: number;

    if (operation === StockOperation.SUBTRACT) {
      if (inventory.quantity < quantity) {
        throw new ConflictException(
          `Insufficient stock for product ${productId}`,
        );
      }
      newQuantity = inventory.quantity - quantity;
    } else {
      newQuantity = inventory.quantity + quantity;
    }

    inventory.quantity = newQuantity;
    inventory.inStock = newQuantity > 0;

    if (newQuantity <= 10) {
      this.eventEmitter.emit('inventory.low', {
        productId,
        quantity: newQuantity,
      });
    }

    await inventory.save();
    return this.toInventoryResponseDto(inventory);
  }

  async setStock(productId: string, quantity: number): Promise<InventoryResponseDto> {
    const inventory = await this.inventoryModel.findOneAndUpdate(
      { productId },
      { quantity, inStock: quantity > 0 },
      {
        upsert: true,
        returnDocument: 'after',
        new: true
      },
    );

    if (quantity <= 10) {
      this.eventEmitter.emit('inventory.low', { productId, quantity });
    }

    return this.toInventoryResponseDto(inventory);
  }

 

  private toInventoryResponseDto(inventory: any): InventoryResponseDto {
    const doc = inventory?.toObject ? inventory.toObject() : inventory;
    return {
      _id: doc._id?.toString(),
      productId: doc.productId?.toString?.(),
      quantity: doc.quantity,
      inStock: doc.inStock,
    };
  }
}
