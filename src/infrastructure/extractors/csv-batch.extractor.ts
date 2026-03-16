import { createReadStream } from 'fs';
import * as csv from 'csv-parser';
import {
  BatchExtractor,
  BatchResult,
  RawWeatherRecord,
} from './batch-extractor.interface';

const BATCH_SIZE = 10;

export class CsvBatchExtractor implements BatchExtractor {
  async getBatches(filePath: string): Promise<BatchResult> {
    const batches: RawWeatherRecord[][] = [];
    let buffer: RawWeatherRecord[] = [];
    let totalRecords = 0;

    await new Promise<void>((resolve, reject) => {
      createReadStream(filePath)
        .pipe(
          csv({
            mapHeaders: ({ header }) =>
              header.trim().toLowerCase().replace(/\s+/g, '_'),
          }),
        )
        .on('data', (row: Record<string, string>) => {
          totalRecords++;
          buffer.push(this.rowToPlainObject(row));
          if (buffer.length >= BATCH_SIZE) {
            batches.push([...buffer]);
            buffer = [];
          }
        })
        .on('end', () => {
          if (buffer.length > 0) {
            batches.push(buffer);
          }
          resolve();
        })
        .on('error', reject);
    });

    return { batches, totalRecords };
  }

  private rowToPlainObject(row: Record<string, string>): RawWeatherRecord {
    const get = (keys: string[]) => {
      for (const k of keys) {
        const v = row[k] ?? row[k.toLowerCase()];
        if (v !== undefined) return v;
      }
      return '';
    };
    return {
      city: get(['city', 'cidade']),
      temperature: parseFloat(
        get(['temperature', 'temp', 'temperature_c']) || '0',
      ),
      temperatureUnit:
        get(['temperatureunit', 'temperature_unit', 'temp_unit']) || 'celsius',
      windSpeed: parseFloat(
        get(['windspeed', 'wind_speed', 'wind_speed_ms']) || '0',
      ),
      windSpeedUnit: get(['windspeedunit', 'wind_speed_unit']) || 'ms',
      humidity: parseFloat(get(['humidity', 'umidade']) || '0'),
      timestamp: get(['timestamp', 'date', 'datetime']),
    };
  }
}
