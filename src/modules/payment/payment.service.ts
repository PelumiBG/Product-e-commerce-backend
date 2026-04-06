import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ConfigService } from '@nestjs/config';
import Paystack from 'paystack-api';
import { CreatePaymentDto } from '../../dto/create-payment.dto';
import { Payment } from '../../models/payment';
import { PaymentStatus } from '../../enums/payment-enum';

@Injectable()
export class PaymentService {
  private paystack: any;

  constructor(
    @InjectModel(Payment.name) private paymentModel: Model<Payment>,
    private configService: ConfigService,
  ) {
    const paystackSecret = this.configService.get<string>(
      'PAYSTACK_SECRET_KEY',
    );
    if (!paystackSecret) {
      throw new Error('PAYSTACK_SECRET_KEY is not defined');
    }
    this.paystack = Paystack(paystackSecret);
  }

  async createPayment(
    createPaymentDto: CreatePaymentDto,
  ): Promise<{ payment: Payment; authorizationUrl: string }> {
    if (createPaymentDto.amount <= 0) {
      throw new BadRequestException('Payment amount must be greater than zero');
    }

    // Initialize payment with Paystack
    const paystackResponse = await this.paystack.transaction.initialize({
      amount: createPaymentDto.amount * 100,
      email: createPaymentDto.email,
      reference: `PAY-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      callback_url: 'http://localhost:3000/payment/verify',
    });

    const payment = await this.paymentModel.create({
      ...createPaymentDto,
      currency: createPaymentDto.currency ?? 'NGN',
      status: PaymentStatus.PENDING,
      reference: paystackResponse.data.reference,
    });

    return {
      payment,
      authorizationUrl: paystackResponse.data.authorization_url,
    };
  }

  async verifyPayment(reference: string): Promise<Payment> {
    const paystackResponse = await this.paystack.transaction.verify({ reference });

    if (paystackResponse.data.status === 'success') {
      const payment = await this.paymentModel.findOneAndUpdate(
        { reference: reference },
        { status: PaymentStatus.COMPLETED },
        { returnDocument: 'after' },
      );
      if (!payment) {
        throw new NotFoundException('Payment not found');
      }
      return payment;
    } else {
      await this.paymentModel.findOneAndUpdate(
        { reference: reference },
        { status: PaymentStatus.FAILED },
      );
      throw new BadRequestException('Payment verification failed');
    }
  }

  async getPaymentById(paymentId: string): Promise<Payment> {
    const payment = await this.paymentModel.findById(paymentId);
    if (!payment) {
      throw new NotFoundException(`Payment with id ${paymentId} not found`);
    }

    return payment;
  }

  async getPaymentsByOrder(orderId: string): Promise<Payment[]> {
    return this.paymentModel.find({ orderId }).sort({ createdAt: -1 }).exec();
  }

  async getAllPayments(): Promise<Payment[]> {
    return this.paymentModel.find().sort({ createdAt: -1 }).exec();
  }
}
