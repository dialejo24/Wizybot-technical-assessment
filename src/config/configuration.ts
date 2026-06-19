/**
 * Centralized configuration factory.
 * All environment variables are read and typed here
 */
export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  openai: {
    apiKey: process.env.OPENAI_API_KEY,
  },
  openExchangeRates: {
    appId: process.env.OPEN_EXCHANGE_RATES_APP_ID,
  },
});