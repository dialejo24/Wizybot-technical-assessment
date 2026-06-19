import { Injectable } from '@nestjs/common';
import { CsvReaderService } from './csv/csv-reader.service';
import { Product } from './interface/product.interface';

/**
 * Responsible solely for product search logic.
 * Depends on CsvReaderService for data access,
 * but knows nothing about how data is read or stored.
 */
@Injectable()
export class ProductsService {
  constructor(private readonly csvReaderService: CsvReaderService) {}

  /**
   * Searches for the 2 most relevant products using keyword matching
   * against the embeddingText column.
   * @param query - The user's search term
   * @returns Array of up to 2 matching products
   */
  searchProducts(query: string): Product[] {
    const keywords = query.toLowerCase().split(/\s+/);
    const records = this.csvReaderService.getRecords();

    const scored = records.map((product) => {
      const text = product.embeddingText.toLowerCase();
      const score = keywords.filter((keyword) => text.includes(keyword)).length;
      return { product, score };
    });

    return scored
      .filter(({ score }) => score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 2)
      .map(({ product }) => ({
        title: product.displayTitle,
        price: product.price,
        productType: product.productType,
        variants: product.variants,
        url: product.url,
        discount: product.discount === '1',
      }));
  }
}