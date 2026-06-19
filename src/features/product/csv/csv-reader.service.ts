import { Injectable, Logger } from '@nestjs/common';
import { parse } from 'csv-parse/sync';
import * as fs from 'fs';
import * as path from 'path';
import { ProductRecord } from '../interface/product.interface';

/**
 * Responsible solely for reading and parsing the products CSV file.
 * Parses line by line to handle malformed quotes gracefully
 * (e.g. product names containing inch symbols like 8").
 * Implements file-based caching to avoid re-reading on every request.
 */
@Injectable()
export class CsvReaderService {
  private readonly logger = new Logger(CsvReaderService.name);

  private recordsCache: ProductRecord[] | null = null;
  private lastModified: number | null = null;

  private readonly columns: string[] = [
    'displayTitle',
    'embeddingText',
    'url',
    'imageUrl',
    'productType',
    'discount',
    'price',
    'variants',
    'createDate',
  ];

  /**
   * Reads and parses the CSV file, using cache if the file has not changed.
   * @param filePath - Path to the CSV file
   * @returns Array of parsed product records
   */
  getRecords(filePath?: string): ProductRecord[] {
    const csvPath = filePath ?? path.join(process.cwd(), 'data', 'products_list.csv');
    const fullPath = path.resolve(csvPath);
    const stats = fs.statSync(fullPath);

    // Return cached records if the file has not been modified
    if (this.recordsCache && this.lastModified === stats.mtimeMs) {
      this.logger.log('Returning cached CSV records');
      return this.recordsCache;
    }

    this.logger.log('Reading CSV file from disk');
    const fileContent = fs.readFileSync(fullPath, 'utf-8');

    // Split into lines and skip the header (line 0)
    const lines = fileContent
      .split('\n')
      .filter((line) => line.trim().length > 0);

    const records: ProductRecord[] = [];

    for (let i = 1; i < lines.length; i++) {
      const record = this.parseLine(lines[i], i + 1);
      if (record) records.push(record);
    }

    this.logger.log(`CSV loaded successfully: ${records.length} products`);

    // Update cache
    this.recordsCache = records;
    this.lastModified = stats.mtimeMs;

    return records;
  }

  /**
   * Attempts to parse a single CSV line.
   * If parsing fails due to malformed quotes, falls back to extracting
   * at least the displayTitle manually.
   * @param line - Raw CSV line string
   * @param lineNumber - Line number for logging purposes
   */
  private parseLine(line: string, lineNumber: number): ProductRecord | null {
    try {
      const parsed = parse(line, {
        columns: this.columns,
        skip_empty_lines: false,
        trim: true,
        relax_quotes: true,
        relax_column_count: true,
        escape: '"',
        quote: '"',
      }) as ProductRecord[];

      if (!parsed || parsed.length === 0) return null;

      // Cast to Record so Object.entries resolves correctly
      const raw = parsed[0] as Record<string, unknown>;
      const cleaned = {} as ProductRecord;

      for (const [key, value] of Object.entries(raw)) {
        (cleaned as Record<string, string>)[key] =
          typeof value === 'string' ? value.trim() : String(value ?? '').trim();
      }

      return cleaned;
    } catch {
      this.logger.warn(`Malformed CSV line ${lineNumber} — attempting fallback parsing`);
      return this.fallbackParseLine(line);
    }
  }

  /**
   * Fallback parser for lines that fail standard CSV parsing.
   * Extracts the displayTitle manually and leaves other fields empty.
   * @param line - Raw CSV line string
   */
  private fallbackParseLine(line: string): ProductRecord | null {
    try {
      const titleMatch = line.match(/^"([^"]*(?:""[^"]*)*)"/);
      if (!titleMatch) return null;

      const displayTitle = titleMatch[1].replace(/""/g, '"');

      return {
        displayTitle,
        embeddingText: '',
        url: '',
        imageUrl: '',
        productType: '',
        discount: '0',
        price: '0.0 USD',
        variants: '',
        createDate: '',
      };
    } catch {
      this.logger.warn('Fallback parsing also failed — skipping line');
      return null;
    }
  }

  /**
   * Clears the cache, forcing the next call to re-read the file.
   * Useful for testing or when the file is updated at runtime.
   */
  clearCache(): void {
    this.recordsCache = null;
    this.lastModified = null;
    this.logger.log('CSV cache cleared');
  }
}