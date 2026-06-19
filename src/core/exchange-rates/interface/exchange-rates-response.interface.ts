/**
 * Raw exchange rates returned by the Open Exchange Rates API.
 * Keys are currency codes (e.g. 'USD', 'EUR'), values are rates relative to USD.
 */
export interface ExchangeRatesResponse {
  base: string;
  timestamp: number;
  rates: Record<string, number>;
}