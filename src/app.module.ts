import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import configuration from './config/configuration';
import { ChatbotModule } from './features/chatbot/chatbot.module';
import { ProductsModule } from './features/product/product.module';
import { CurrencyModule } from './features/currency/currency.module';

@Module({
  imports: [
    // Load configuration globally — available in all modules via ConfigService
    ConfigModule.forRoot({
      isGlobal: true,
      load: [configuration],
      envFilePath: '.env',
    }),
    ChatbotModule,
    ProductsModule,
    CurrencyModule,
  ],
})
export class AppModule {}