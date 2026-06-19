import { Injectable } from '@nestjs/common';
import { ExchangeRatesClient } from '../../core/exchange-rates/exchange-rates.client';
import { ConversionResult } from './interface/conversion-result.interface';

/**
 * Handles currency conversion logic.
 * Depends on ExchangeRatesClient for data fetching,
 * but knows nothing about HTTP or API details.
 */
@Injectable()
export class CurrencyService {
  constructor(private readonly exchangeRatesClient: ExchangeRatesClient) {}

  /**
   * Converts an amount between two currencies.
   * Since the free tier base is always USD, we convert:
   * fromCurrency → USD → toCurrency
   * @param amount - Amount to convert
   * @param fromCurrency - Source currency code (e.g. 'USD')
   * @param toCurrency - Target currency code (e.g. 'EUR')
   */
  async convertCurrencies(
    amount: number,
    fromCurrency: string,
    toCurrency: string,
  ): Promise<ConversionResult> {
    const { rates } = await this.exchangeRatesClient.getLatestRates();

    const from = fromCurrency.toUpperCase();
    const to = toCurrency.toUpperCase();

    // Convert to USD first (base currency), then to target
    const amountInUsd = amount / rates[from];
    const convertedAmount = amountInUsd * rates[to];
    const exchangeRate = rates[to] / rates[from];

    return {
      amount,
      fromCurrency: from,
      toCurrency: to,
      convertedAmount: Math.round(convertedAmount * 100) / 100,
      exchangeRate: Math.round(exchangeRate * 10000) / 10000,
    };
  }
}