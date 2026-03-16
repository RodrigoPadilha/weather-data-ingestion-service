export type RawWeatherRecord = Record<string, unknown>;

export interface BatchResult {
  batches: RawWeatherRecord[][];
  totalRecords: number;
}

export interface BatchExtractor {
  getBatches(filePath: string): Promise<BatchResult>;
}
