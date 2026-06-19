import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import { ProductsService } from '../../product/product.service';
import { CurrencyService } from '../../currency/currency.service';

/**
 * Responsible solely for executing the tool requested by OpenAI.
 * Acts as a dispatcher: receives a tool name and arguments,
 * delegates to the correct service, and returns the result as a string
 * so OpenAI can read it in the second call.
 */
@Injectable()
export class ToolExecutorService {
  private readonly logger = new Logger(ToolExecutorService.name);

  constructor(
    private readonly productsService: ProductsService,
    private readonly currencyService: CurrencyService,
  ) {}

  /**
   * Executes the tool indicated by OpenAI and returns the result as a JSON string.
   * @param toolName - Name of the tool to execute
   * @param toolArgs - Parsed arguments provided by OpenAI
   */
  async execute(
    toolName: string,
    toolArgs: Record<string, any>,
  ): Promise<string> {
    this.logger.log(`Executing tool: "${toolName}" with args: ${JSON.stringify(toolArgs)}`);

    switch (toolName) {
      case 'searchProducts':
        return this.handleSearchProducts(toolArgs.query);

      case 'convertCurrencies':
        return this.handleConvertCurrencies(
          toolArgs.amount,
          toolArgs.fromCurrency,
          toolArgs.toCurrency,
        );

      default:
        throw new BadRequestException(`Unknown tool requested: "${toolName}"`);
    }
  }

  /**
   * Searches for products and serializes the result for OpenAI.
   */
  private handleSearchProducts(query: string): string {
    const products = this.productsService.searchProducts(query);

    if (products.length === 0) {
      return 'No products found matching the query.';
    }

    return JSON.stringify(products, null, 2);
  }

  /**
   * Converts currencies and serializes the result for OpenAI.
   */
  private async handleConvertCurrencies(
    amount: number,
    fromCurrency: string,
    toCurrency: string,
  ): Promise<string> {
    const result = await this.currencyService.convertCurrencies(
      amount,
      fromCurrency,
      toCurrency,
    );

    return JSON.stringify(result, null, 2);
  }
}