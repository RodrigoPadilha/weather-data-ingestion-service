import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { unlink } from 'fs/promises';
import { resolve } from 'path';
import { WEATHER_QUEUE_NAME } from '../../infrastructure/queue/weather.processor';
import { WeatherBatchService } from '../../infrastructure/services/weather-batch.service';
import { BatchResult } from '../../infrastructure/extractors/batch-extractor.interface';

export interface IngestResult {
  message: string;
  jobIds: string[];
  totalRecords: number;
  batchCount: number;
}

@Injectable()
export class IngestWeatherOrchestrator {
  constructor(
    private readonly batchService: WeatherBatchService,
    @InjectQueue(WEATHER_QUEUE_NAME) private readonly weatherQueue: Queue,
    private readonly config: ConfigService,
  ) {}

  async execute(filePath: string, contentType: string): Promise<IngestResult> {
    this.validatePath(filePath);

    let result: BatchResult;
    try {
      result = await this.batchService.getBatches(filePath, contentType);
    } finally {
      await this.cleanupFile(filePath);
    }

    const jobIds = await this.publishBatches(result.batches);
    return {
      message: `Weather data queued: ${result.totalRecords} records in ${result.batches.length} batch(es)`,
      jobIds,
      totalRecords: result.totalRecords,
      batchCount: result.batches.length,
    };
  }

  private validatePath(filePath: string): void {
    const resolved = resolve(filePath);
    const appConfig =
      this.config.get<{ upload?: { dir?: string } }>('app') ?? {};
    const uploadDir = resolve(appConfig.upload?.dir ?? './temp/uploads');
    if (!resolved.startsWith(uploadDir)) {
      throw new Error('Invalid file path: path traversal not allowed');
    }
  }

  private async publishBatches(
    batches: Record<string, unknown>[][],
  ): Promise<string[]> {
    const appConfig =
      this.config.get<{ queue?: { attempts?: number; backoffDelay?: number } }>(
        'app',
      ) ?? {};
    const attempts = appConfig.queue?.attempts ?? 3;
    const backoffDelay = appConfig.queue?.backoffDelay ?? 1000;

    const jobs = batches.map((batch) => ({
      name: 'ingest-batch',
      data: { batch },
      opts: {
        attempts,
        backoff: { type: 'exponential' as const, delay: backoffDelay },
      },
    }));

    const added = await this.weatherQueue.addBulk(jobs);
    return added.map((j) => String(j.id ?? j.id));
  }

  private async cleanupFile(filePath: string): Promise<void> {
    try {
      await unlink(filePath);
    } catch {
      // Best effort - log but don't fail
    }
  }
}
