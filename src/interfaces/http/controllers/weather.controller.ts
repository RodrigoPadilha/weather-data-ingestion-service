import {
  Controller,
  Post,
  Get,
  HttpCode,
  HttpStatus,
  UseInterceptors,
  UploadedFile,
  Query,
  BadRequestException,
  UnsupportedMediaTypeException,
  Logger,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { WEATHER_REPOSITORY_TOKEN } from '../../../infrastructure/queue/weather.processor';
import { WeatherRepository } from '../../../domain/repositories/weather.repository.interface';
import { multerConfig } from '../../../infrastructure/config/multer.config';
import { IngestWeatherOrchestrator } from '../../../application/use-cases/ingest-weather-orchestrator';
import {
  PaginatedWeatherResponseDto,
  WeatherResponseDto,
} from '../../../application/dto/weather-response.dto';
import { PaginationQueryDto } from '../../../application/dto/pagination-query.dto';
import { Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Controller('weather')
export class WeatherController {
  private readonly logger = new Logger(WeatherController.name);

  constructor(
    @Inject(WEATHER_REPOSITORY_TOKEN)
    private readonly weatherRepository: WeatherRepository,
    private readonly orchestrator: IngestWeatherOrchestrator,
    private readonly config: ConfigService,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(FileInterceptor('file', multerConfig))
  async ingestWeather(
    @UploadedFile() file: Express.Multer.File,
  ): Promise<{ message: string; jobIds: string[] }> {
    if (!file) {
      throw new BadRequestException('No file uploaded. Use field name: file');
    }

    const contentType = file.mimetype;
    const supported = this.config.get<string[]>('app.supportedContentTypes', [
      'application/json',
      'application/xml',
      'text/xml',
      'text/csv',
    ]);
    if (!supported.includes(contentType)) {
      throw new UnsupportedMediaTypeException(
        `Unsupported format. Use: ${supported.join(', ')}`,
      );
    }

    const result = await this.orchestrator.execute(file.path, contentType);

    this.logger.log(
      `Total: ${result.totalRecords} records published in ${result.batchCount} batch(es), jobIds=[${result.jobIds.join(', ')}]`,
    );

    return {
      message: result.message,
      jobIds: result.jobIds,
    };
  }

  @Get()
  async getWeather(
    @Query('city') city?: string,
    @Query() pagination?: PaginationQueryDto,
  ): Promise<PaginatedWeatherResponseDto | { data: WeatherResponseDto[] }> {
    if (!city) {
      throw new BadRequestException('city query parameter is required');
    }

    const p = pagination ?? {};
    const hasPagination =
      p.page !== undefined ||
      p.limit !== undefined ||
      p.from !== undefined ||
      p.to !== undefined;

    if (hasPagination) {
      const { data, total } = await this.weatherRepository.findByCityPaginated(
        city,
        {
          page: p.page ?? 1,
          limit: p.limit ?? 50,
          from: p.from ? new Date(p.from) : undefined,
          to: p.to ? new Date(p.to) : undefined,
        },
      );

      const page = p.page ?? 1;
      const limit = p.limit ?? 50;
      const totalPages = Math.ceil(total / limit);

      return {
        data: data.map(this.toResponseDto),
        meta: {
          page,
          limit,
          total,
          totalPages,
        },
      };
    }

    const data = await this.weatherRepository.findByCity(city);
    return {
      data: data.map(this.toResponseDto),
    };
  }

  private toResponseDto(w: {
    city: string;
    temperatureC: number;
    windSpeedMs: number;
    humidity: number;
    timestamp: Date;
  }): WeatherResponseDto {
    return {
      city: w.city,
      temperatureC: w.temperatureC,
      windSpeedMs: w.windSpeedMs,
      humidity: w.humidity,
      timestamp: w.timestamp.toISOString(),
    };
  }
}
