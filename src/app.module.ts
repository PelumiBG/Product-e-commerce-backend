import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { Module } from "@nestjs/common";
import { UsersModule } from "./modules/users/users.module";
import {ProductModule} from "./modules/product/product.module";
import { OrderModule } from "./modules/order/order.module";
import { PaymentModule } from "./modules/payment/payment.module";
import { InventoryModule } from "./modules/inventory/inventory.module";
import { AuthModule } from "./modules/auth/auth.module";
import { SharedModule } from "./shared/shared.module";


@Module({
  imports: [
    SharedModule,
    ConfigModule.forRoot({ isGlobal: true }),

    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
        ssl: true,
        tlsAllowInvalidCertificates: true,
      }),
      inject: [ConfigService],
    }),

    UsersModule,
    ProductModule,
    OrderModule,
    PaymentModule,
    InventoryModule,
    AuthModule,
  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
