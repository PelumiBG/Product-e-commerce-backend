import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, ClientSession } from 'mongoose';
import { InventoryService } from '../inventory/inventory.service';
import { ProductService } from '../product/product.service';
import { CreateOrderDto } from 'src/dto/create-order.dto';
import { Order } from 'src/models/orders';
import { OrderStatus } from 'src/enums/order-enum';
import { StockOperation } from 'src/dto/update-stock.dto';

@Injectable()
export class OrderService {
  constructor(
    @InjectModel(Order.name) private orderModel: Model<Order>,
    private readonly productService: ProductService,
    private readonly inventoryService: InventoryService,
  ) {}

  async createOrder(createOrderDto: CreateOrderDto): Promise<Order> {
    const session = await this.orderModel.db.startSession();
    session.startTransaction();

    try {
      const { productId, quantity, userId } = createOrderDto;

      if (quantity <= 0) {
        throw new BadRequestException('Quantity must be greater than zero');
      }

      const product = await this.productService.getProduct(productId);
      await this.inventoryService.checkAvailability(productId, quantity);

      await this.inventoryService.updateStock(productId, {
        quantity,
        operation: StockOperation.SUBTRACT,
      });

      const order = await this.orderModel.create([{
        productId,
        userId,
        quantity,
        totalPrice: product.price * quantity,
        status: OrderStatus.PENDING,
      }], { session });

      await session.commitTransaction();
      return order[0];
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }

  async getOrderById(orderId: string): Promise<Order> {
    const order = await this.orderModel
      .findById(orderId)
      .populate('productId', 'productName price');
    if (!order) {
      throw new BadRequestException(`Order with id ${orderId} not found`);
    }
    return order;
  }

  async getOrdersByUser(userId: string): Promise<Order[]> {
    return this.orderModel.find({ userId }).sort({ createdAt: -1 }).exec();
  }

  async getAllOrders(): Promise<Order[]> {
    return this.orderModel.find().sort({ createdAt: -1 }).exec();
  }

  async cancelOrder(orderId: string): Promise<Order> {
    const session = await this.orderModel.db.startSession();
    session.startTransaction();

    try {
      const order = await this.orderModel.findById(orderId).session(session);
      if (!order) {
        throw new BadRequestException(`Order with id ${orderId} not found`);
      }

      if (order.status === OrderStatus.COMPLETED) {
        throw new BadRequestException('Cannot cancel completed order');
      }

      await this.inventoryService.updateStock(order.productId.toString(), {
        quantity: order.quantity,
        operation: StockOperation.ADD,
      });

      order.status = OrderStatus.CANCELED;
      await order.save({ session });

      await session.commitTransaction();
      return order;
    } catch (error) {
      await session.abortTransaction();
      throw error;
    } finally {
      session.endSession();
    }
  }
}
