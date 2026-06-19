import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ExchangeRatesResponse } from './interface/exchange-rates-response.interface';
import axios from 'axios';



/**
 * HTTP client responsible solely for communicating with the Open Exchange Rates API.
 * Isolating this here means CurrencyService never needs to know about
 * HTTP details, base URLs, or API keys.
 */
@Injectable()
export class ExchangeRatesClient {
  private readonly logger = new Logger(ExchangeRatesClient.name);

  constructor(private readonly configService: ConfigService) {}

  /**
   * Fetches the latest exchange rates from Open Exchange Rates API.
   * All rates are relative to USD (free tier limitation).
   * @returns Exchange rates keyed by currency code
   */
  async getLatestRates(): Promise<ExchangeRatesResponse> {
    const baseUrl = this.configService.get<string>('openExchangeRates.baseUrl');
    const appId = this.configService.get<string>('openExchangeRates.appId');

    this.logger.log('Fetching latest exchange rates');

    const { data } = await axios.get<ExchangeRatesResponse>(
      `${baseUrl}/latest.json?app_id=${appId}`,
    );

    return data;
  }
}