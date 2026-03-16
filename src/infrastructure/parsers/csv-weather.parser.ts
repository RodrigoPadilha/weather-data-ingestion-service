import { Readable } from 'stream';
import * as csv from 'csv-parser';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { WeatherParser } from './weather-parser.interface';
import { WeatherInputDto } from '../../application/dto/weather-input.dto';

export class CsvWeatherParser implements WeatherParser {
  async parse(data: string): Promise<WeatherInputDto[]> {
    const rows: Record<string, string>[] = await this.parseCsvToRows(data);
    const dtos: WeatherInputDto[] = [];

    for (const row of rows) {
      const dto = this.rowToDto(row);
      const errors = await validate(dto);
      if (errors.length > 0) {
        const messages = errors
          .flatMap((e) => Object.values(e.constraints || {}))
          .join('; ');
        throw new Error(`Invalid weather data: ${messages}`);
      }
      dtos.push(dto);
    }

    return dtos;
  }

  parseStream(stream: Readable): Promise<WeatherInputDto[]> {
    return new Promise((resolve, reject) => {
      const rows: Record<string, string>[] = [];
      stream
        .pipe(
          csv({
            mapHeaders: ({ header }) =>
              header.trim().toLowerCase().replace(/\s+/g, '_'),
          }),
        )
        .on('data', (row: Record<string, string>) => rows.push(row))
        .on('end', async () => {
          try {
            const dtos: WeatherInputDto[] = [];
            for (const row of rows) {
              const dto = this.rowToDto(row);
              const errors = await validate(dto);
              if (errors.length > 0) {
                const messages = errors
                  .flatMap((e) => Object.values(e.constraints || {}))
                  .join('; ');
                reject(new Error(`Invalid weather data: ${messages}`));
                return;
              }
              dtos.push(dto);
            }
            resolve(dtos);
          } catch (err) {
            reject(err);
          }
        })
        .on('error', reject);
    });
  }

  private rowToDto(row: Record<string, string>): WeatherInputDto {
    const get = (keys: string[]) => {
      for (const k of keys) {
        const v = row[k] ?? row[k.toLowerCase()];
        if (v !== undefined) return v;
      }
      return '';
    };

    return plainToInstance(
      WeatherInputDto,
      {
        city: get(['city', 'cidade']),
        temperature: parseFloat(
          get(['temperature', 'temp', 'temperature_c']) || '0',
        ),
        temperatureUnit:
          get(['temperatureunit', 'temperature_unit', 'temp_unit']) ||
          'celsius',
        windSpeed: parseFloat(
          get(['windspeed', 'wind_speed', 'wind_speed_ms']) || '0',
        ),
        windSpeedUnit: get(['windspeedunit', 'wind_speed_unit']) || 'ms',
        humidity: parseFloat(get(['humidity', 'umidade']) || '0'),
        timestamp: get(['timestamp', 'date', 'datetime']),
      },
      { enableImplicitConversion: true },
    );
  }

  private parseCsvToRows(data: string): Promise<Record<string, string>[]> {
    return new Promise((resolve, reject) => {
      const rows: Record<string, string>[] = [];
      const stream = Readable.from([data]);
      stream
        .pipe(
          csv({
            mapHeaders: ({ header }) =>
              header.trim().toLowerCase().replace(/\s+/g, '_'),
          }),
        )
        .on('data', (row: Record<string, string>) => rows.push(row))
        .on('end', () => resolve(rows))
        .on('error', reject);
    });
  }
}
