import { readFile } from 'fs/promises';
import { ParserFactory } from '../factories/parser.factory';
import {
  BatchExtractor,
  BatchResult,
  RawWeatherRecord,
} from './batch-extractor.interface';

const BATCH_SIZE = 10;

export class JsonBatchExtractor implements BatchExtractor {
  async getBatches(filePath: string): Promise<BatchResult> {
    const content = await readFile(filePath, 'utf-8');
    const parser = ParserFactory.getParser('application/json');
    const dtos = await parser.parse(content);
    const batches = this.chunk(
      dtos as unknown as RawWeatherRecord[],
      BATCH_SIZE,
    );
    return { batches, totalRecords: dtos.length };
  }

  private chunk<T>(arr: T[], size: number): T[][] {
    const result: T[][] = [];
    for (let i = 0; i < arr.length; i += size) {
      result.push(arr.slice(i, i + size));
    }
    return result;
  }
}
