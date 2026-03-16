import { BatchExtractorFactory } from '../factories/batch-extractor.factory';
import { BatchResult } from '../extractors/batch-extractor.interface';

export type { RawWeatherRecord } from '../extractors/batch-extractor.interface';
export type { BatchResult };

export class WeatherBatchService {
  async getBatches(
    filePath: string,
    contentType: string,
  ): Promise<BatchResult> {
    const extractor = BatchExtractorFactory.getExtractor(contentType);
    return extractor.getBatches(filePath);
  }
}
