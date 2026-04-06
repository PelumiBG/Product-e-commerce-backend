import { Body, Controller, Get, Param, Post, Query, Headers, BadRequestException } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { CreatePaymentDto } from '../../dto/create-payment.dto';

@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post()
  async createPayment(@Body() createPaymentDto: CreatePaymentDto) {
    return this.paymentService.createPayment(createPaymentDto);
  }

  @Post('webhook')
  async handleWebhook(@Body() body: any, @Headers('x-paystack-signature') signature: string) {
    // Verify webhook signature
    const crypto = require('crypto');
    const expectedSignature = crypto
      .createHmac('sha512', process.env.PAYSTACK_SECRET_KEY)
      .update(JSON.stringify(body))
      .digest('hex');

    if (signature !== expectedSignature) {
      throw new BadRequestException('Invalid webhook signature');
    }

    if (body.event === 'charge.success') {
      await this.paymentService.verifyPayment(body.data.reference);
    }

    return { status: 'ok' };
  }

  @Get('verify')
  async verifyPayment(@Query('reference') reference: string) {
    return this.paymentService.verifyPayment(reference);
  }

  @Get('order/:orderId')
  async getPaymentsByOrder(@Param('orderId') orderId: string) {
    return this.paymentService.getPaymentsByOrder(orderId);
  }

  @Get(':id')
  async getPaymentById(@Param('id') id: string) {
    return this.paymentService.getPaymentById(id);
  }

  @Get()
  async getAllPayments() {
    return this.paymentService.getAllPayments();
  }
}
