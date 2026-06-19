import { Test, TestingModule } from '@nestjs/testing';
import { ProductsService } from './product.service';
import { CsvReaderService } from './csv/csv-reader.service';
import { mockRecords } from './mock/product.mock';




describe('ProductsService', () => {
  let service: ProductsService;
  let csvReaderService: jest.Mocked<CsvReaderService>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductsService,
        {
          provide: CsvReaderService,
          // Mock CsvReaderService so tests don't depend on the filesystem
          useValue: {
            getRecords: jest.fn().mockReturnValue(mockRecords),
          },
        },
      ],
    }).compile();

    service = module.get<ProductsService>(ProductsService);
    csvReaderService = module.get(CsvReaderService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return up to 2 products matching the query', () => {
    const results = service.searchProducts('phone technology');
    expect(results.length).toBeLessThanOrEqual(2);
  });

  it('should return products relevant to the query', () => {
    const results = service.searchProducts('watch');
    expect(results[0].title).toBe('Apple Watch SE');
  });

  it('should return an empty array when no products match the query', () => {
    const results = service.searchProducts('motorcycle');
    expect(results).toHaveLength(0);
  });

  it('should map discount field correctly', () => {
    const results = service.searchProducts('iphone');
    expect(results[0].discount).toBe(true);

    const watchResults = service.searchProducts('watch');
    expect(watchResults[0].discount).toBe(false);
  });

  it('should call CsvReaderService.getRecords on every search', () => {
    service.searchProducts('phone');
    service.searchProducts('watch');
    expect(csvReaderService.getRecords).toHaveBeenCalledTimes(2);
  });
});