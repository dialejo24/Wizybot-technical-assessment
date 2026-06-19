import { Test, TestingModule } from '@nestjs/testing';
import { ToolExecutorService } from './tool-executor.service';
import { ProductsService } from '../../product/product.service';
import { CurrencyService } from '../../currency/currency.service';
import { BadRequestException } from '@nestjs/common';

describe('ToolExecutorService', () => {
  let service: ToolExecutorService;
  let productsService: jest.Mocked<ProductsService>;
  let currencyService: jest.Mocked<CurrencyService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ToolExecutorService,
        {
          provide: ProductsService,
          useValue: {
            searchProducts: jest.fn().mockReturnValue([
              {
                title: 'iPhone 12',
                price: '900.0 USD',
                productType: 'Technology',
                variants: 'Color (Black, Blue)',
                url: 'https://store.com/iphone-12',
                discount: true,
              },
            ]),
          },
        },
        {
          provide: CurrencyService,
          useValue: {
            convertCurrencies: jest.fn().mockResolvedValue({
              amount: 900,
              fromCurrency: 'USD',
              toCurrency: 'EUR',
              convertedAmount: 835.2,
              exchangeRate: 0.928,
            }),
          },
        },
      ],
    }).compile();

    service = module.get<ToolExecutorService>(ToolExecutorService);
    productsService = module.get(ProductsService);
    currencyService = module.get(CurrencyService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('searchProducts', () => {
    it('should call ProductsService with the correct query', async () => {
      await service.execute('searchProducts', { query: 'phone' });
      expect(productsService.searchProducts).toHaveBeenCalledWith('phone');
    });

    it('should return serialized product results', async () => {
      const result = await service.execute('searchProducts', { query: 'phone' });
      const parsed = JSON.parse(result);
      expect(parsed[0].title).toBe('iPhone 12');
    });

    it('should return a not found message when no products match', async () => {
      productsService.searchProducts.mockReturnValueOnce([]);
      const result = await service.execute('searchProducts', { query: 'motorcycle' });
      expect(result).toBe('No products found matching the query.');
    });
  });

  describe('convertCurrencies', () => {
    it('should call CurrencyService with correct arguments', async () => {
      await service.execute('convertCurrencies', {
        amount: 900,
        fromCurrency: 'USD',
        toCurrency: 'EUR',
      });

      expect(currencyService.convertCurrencies).toHaveBeenCalledWith(900, 'USD', 'EUR');
    });

    it('should return serialized conversion result', async () => {
      const result = await service.execute('convertCurrencies', {
        amount: 900,
        fromCurrency: 'USD',
        toCurrency: 'EUR',
      });

      const parsed = JSON.parse(result);
      expect(parsed.convertedAmount).toBe(835.2);
      expect(parsed.toCurrency).toBe('EUR');
    });
  });

  describe('unknown tool', () => {
    it('should throw BadRequestException for unknown tool names', async () => {
      await expect(
        service.execute('unknownTool', {}),
      ).rejects.toThrow(BadRequestException);
    });
  });
});