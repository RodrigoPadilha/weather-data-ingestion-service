import { Module, MiddlewareConsumer, NestModule } from '@nestjs/common';
import { PrismaService } from '../infrastructure/database/prisma.service';
import { PostgresWeatherRepository } from '../infrastructure/repositories/postgres-weather.repository';
import {
  WeatherProcessor,
  WEATHER_REPOSITORY_TOKEN,
} from '../infrastructure/queue/weather.processor';
import { WeatherController } from '../interfaces/http/controllers/weather.controller';
import { QueueModule } from '../infrastructure/queue/queue.module';
import { WeatherBatchService } from '../infrastructure/services/weather-batch.service';
import { IngestWeatherOrchestrator } from '../application/use-cases/ingest-weather-orchestrator';
import { IngestWeatherUseCase } from '../application/use-cases/ingest-weather.usecase';
import { CorrelationIdMiddleware } from '../infrastructure/middleware/correlation-id.middleware';

@Module({
  imports: [QueueModule],
  controllers: [WeatherController],
  providers: [
    WeatherBatchService,
    IngestWeatherOrchestrator,
    IngestWeatherUseCase,
    PrismaService,
    {
      provide: WEATHER_REPOSITORY_TOKEN,
      useClass: PostgresWeatherRepository,
    },
    WeatherProcessor,
  ],
})
export class WeatherModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(CorrelationIdMiddleware).forRoutes('*');
  }
}
