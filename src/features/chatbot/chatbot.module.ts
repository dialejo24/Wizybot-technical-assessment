import { Module } from '@nestjs/common';
import { ChatbotController } from './chatbot.controller';
import { ChatbotService } from './chatbot.service';
import { ProductsModule } from '../product/product.module';
import { CurrencyModule } from '../currency/currency.module';
import { ToolExecutorService } from './tools/tool-executor.service';
import { OpenAiClient } from '../../core/openai/openai.client';

@Module({
  imports: [ProductsModule, CurrencyModule],
  controllers: [ChatbotController],
  providers: [ChatbotService, ToolExecutorService, OpenAiClient],
})
export class ChatbotModule {}