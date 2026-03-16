import { Injectable } from '@nestjs/common';
import {
  WeatherRepository,
  FindByCityOptions,
  PaginatedResult,
} from '../../domain/repositories/weather.repository.interface';
import { Weather } from '../../domain/entities/weather.entity';
import { PrismaService } from '../database/prisma.service';

const BATCH_SIZE = 100;

@Injectable()
export class PostgresWeatherRepository implements WeatherRepository {
  constructor(private readonly prisma: PrismaService) {}

  async save(weather: Weather): Promise<void> {
    await this.prisma.weatherMeasurement.upsert({
      where: {
        city_timestamp: {
          city: weather.city,
          timestamp: weather.timestamp,
        },
      },
      create: {
        city: weather.city,
        temperature_c: weather.temperatureC,
        wind_speed_ms: weather.windSpeedMs,
        humidity: weather.humidity,
        timestamp: weather.timestamp,
      },
      update: {
        temperature_c: weather.temperatureC,
        wind_speed_ms: weather.windSpeedMs,
        humidity: weather.humidity,
      },
    });
  }

  async saveMany(weather: Weather[]): Promise<void> {
    if (weather.length === 0) return;

    for (let i = 0; i < weather.length; i += BATCH_SIZE) {
      const batch = weather.slice(i, i + BATCH_SIZE);
      await this.prisma.$transaction(
        batch.map((w) =>
          this.prisma.weatherMeasurement.upsert({
            where: {
              city_timestamp: {
                city: w.city,
                timestamp: w.timestamp,
              },
            },
            create: {
              city: w.city,
              temperature_c: w.temperatureC,
              wind_speed_ms: w.windSpeedMs,
              humidity: w.humidity,
              timestamp: w.timestamp,
            },
            update: {
              temperature_c: w.temperatureC,
              wind_speed_ms: w.windSpeedMs,
              humidity: w.humidity,
            },
          }),
        ),
      );
    }
  }

  async findByCity(city: string): Promise<Weather[]> {
    const rows = await this.prisma.weatherMeasurement.findMany({
      where: { city },
      orderBy: { timestamp: 'desc' },
    });
    return rows.map(this.toWeather);
  }

  async findByCityPaginated(
    city: string,
    options: FindByCityOptions,
  ): Promise<PaginatedResult<Weather>> {
    const { page = 1, limit = 50, from, to } = options;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { city };
    if (from || to) {
      where.timestamp = {};
      if (from) (where.timestamp as Record<string, Date>).gte = from;
      if (to) (where.timestamp as Record<string, Date>).lte = to;
    }

    const [rows, total] = await Promise.all([
      this.prisma.weatherMeasurement.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.weatherMeasurement.count({ where }),
    ]);

    return {
      data: rows.map(this.toWeather),
      total,
    };
  }

  private toWeather(row: {
    city: string;
    temperature_c: number;
    wind_speed_ms: number;
    humidity: number;
    timestamp: Date;
  }): Weather {
    return {
      city: row.city,
      temperatureC: row.temperature_c,
      windSpeedMs: row.wind_speed_ms,
      humidity: row.humidity,
      timestamp: row.timestamp,
    };
  }
}
