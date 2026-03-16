import { Inject, Logger } from '@nestjs/common';
import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { IngestWeatherUseCase } from '../../application/use-cases/ingest-weather.usecase';
import { WeatherRepository } from '../../domain/repositories/weather.repository.interface';
import { WeatherInputDto } from '../../application/dto/weather-input.dto';

export const WEATHER_QUEUE_NAME = 'weather-ingestion';
export const WEATHER_REPOSITORY_TOKEN = 'WeatherRepository';

export interface WeatherBatchJobPayload {
  batch: Record<string, unknown>[];
}

@Processor(WEATHER_QUEUE_NAME)
export class WeatherProcessor extends WorkerHost {
  private readonly logger = new Logger(WeatherProcessor.name);

  constructor(
    @Inject(WEATHER_REPOSITORY_TOKEN)
    private readonly weatherRepository: WeatherRepository,
    private readonly ingestUseCase: IngestWeatherUseCase,
  ) {
    super();
  }

  async process(job: Job<WeatherBatchJobPayload>): Promise<void> {
    const { batch } = job.data;

    const successList: WeatherInputDto[] = [];
    const failedList: { index: number; data: unknown; error: string }[] = [];

    for (let i = 0; i < batch.length; i++) {
      try {
        const dto = plainToInstance(WeatherInputDto, batch[i], {
          enableImplicitConversion: true,
        });
        const errors = await validate(dto);
        if (errors.length > 0) {
          const messages = errors
            .flatMap((e) => Object.values(e.constraints || {}))
            .join('; ');
          throw new Error(messages);
        }
        successList.push(dto);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : String(err);
        failedList.push({ index: i, data: batch[i], error: errorMessage });
        this.logger.warn(
          `Job ${job.id} - Row ${i + 1} failed: ${errorMessage}`,
          batch[i],
        );
      }
    }

    if (successList.length > 0) {
      await this.ingestUseCase.execute(successList);
      this.logger.log(
        `Job ${job.id} - Saved ${successList.length} record(s): ${successList
          .map((r) => `${r.city}@${r.timestamp}`)
          .join(', ')}`,
      );
    }

    if (failedList.length > 0) {
      this.logger.error(
        `Job ${job.id} - Failed ${failedList.length} record(s):`,
        failedList.map((f) => ({
          row: f.index + 1,
          error: f.error,
          data: f.data,
        })),
      );
    }
  }
}
