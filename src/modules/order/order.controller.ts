import { Body, Controller, Get, Param, Post, Patch, UseGuards, HttpCode } from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from 'src/dto/create-order.dto';
import { JwtAuthGuard } from 'src/guards/jwt.guards';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post('create')
  @UseGuards(JwtAuthGuard)

  async createOrder(@Body() createOrderDto: CreateOrderDto) {
    return this.orderService.createOrder(createOrderDto);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  async getOrderById(@Param('id') id: string) {
    return this.orderService.getOrderById(id);
  }

  @Get('user/:userId')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  async getOrdersByUser(@Param('userId') userId: string) {
    return this.orderService.getOrdersByUser(userId);
  }

  @Get('all')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)

  async getAllOrders() {
    return this.orderService.getAllOrders();
  }

  @Patch(':id/cancel')
  @UseGuards(JwtAuthGuard)
  @HttpCode(200)
  async cancelOrder(@Param('id') id: string) {
    return this.orderService.cancelOrder(id);
  }
}
