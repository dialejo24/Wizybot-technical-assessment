import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';
import * as path from 'path';
import { ProductRecord } from '../interface/product.interface';

/**
 * Responsible solely for reading and parsing the products CSV file.
 * Separating this concern allows swapping the data source
 * (e.g. a database) without touching the search logic.
 */
@Injectable()
export class CsvReaderService implements OnModuleInit {
  private readonly logger = new Logger(CsvReaderService.name);
  private records: ProductRecord[] = [];

  onModuleInit() {
    const csvPath = path.join(process.cwd(), 'data', 'products_list.csv');

    try {
      const fileContent = fs.readFileSync(csvPath, 'utf-8');
      this.records = parse(fileContent, {
        columns: true,
        skip_empty_lines: true,
        trim: true,
      }) as ProductRecord[];

      this.logger.log(`CSV loaded successfully: ${this.records.length} products`);
    } catch (error) {
      this.logger.error('Failed to load products CSV', error);
      throw error;
    }
  }

  /**
   * Returns all parsed product records.
   */
  getRecords(): ProductRecord[] {
    return this.records;
  }
}