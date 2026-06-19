import { Module } from '@nestjs/common';
import { ProductsService } from './product.service';
import { CsvReaderService } from './csv/csv-reader.service';

@Module({
  providers: [CsvReaderService, ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}