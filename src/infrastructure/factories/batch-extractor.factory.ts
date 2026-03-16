import { BatchExtractor } from '../extractors/batch-extractor.interface';
import { CsvBatchExtractor } from '../extractors/csv-batch.extractor';
import { JsonBatchExtractor } from '../extractors/json-batch.extractor';
import { XmlBatchExtractor } from '../extractors/xml-batch.extractor';

const CONTENT_TYPE_MAP: Record<string, () => BatchExtractor> = {
  'application/json': () => new JsonBatchExtractor(),
  'application/xml': () => new XmlBatchExtractor(),
  'text/xml': () => new XmlBatchExtractor(),
  'text/csv': () => new CsvBatchExtractor(),
};

export class BatchExtractorFactory {
  static getExtractor(contentType: string): BatchExtractor {
    const normalized = contentType.split(';')[0].trim().toLowerCase();
    const factory = CONTENT_TYPE_MAP[normalized];

    if (!factory) {
      throw new Error(`Unsupported content type: ${contentType}`);
    }

    return factory();
  }
}
