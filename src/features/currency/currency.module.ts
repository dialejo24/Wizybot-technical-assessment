import { Module } from '@nestjs/common';
import { CurrencyService } from './currency.service';
import { ExchangeRatesClient } from '../../core/exchange-rates/exchange-rates.client';

@Module({
  providers: [ExchangeRatesClient, CurrencyService],
  exports: [CurrencyService],
})
export class CurrencyModule {}