import { parseStringPromise } from 'xml2js';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { WeatherParser } from './weather-parser.interface';
import { WeatherInputDto } from '../../application/dto/weather-input.dto';

interface XmlWeatherRecord {
  city?: string[];
  temperature?: string[];
  temperatureUnit?: string[];
  windSpeed?: string[];
  windSpeedUnit?: string[];
  humidity?: string[];
  timestamp?: string[];
}

export class XmlWeatherParser implements WeatherParser {
  async parse(data: string): Promise<WeatherInputDto[]> {
    const result = await parseStringPromise(data, { explicitArray: true });

    const root = result.weather || result.root || result.data || result;
    const records = root.record || root.measurement || root.item || [];

    const items = Array.isArray(records) ? records : [records];
    const dtos: WeatherInputDto[] = [];

    for (const item of items) {
      const record = item as XmlWeatherRecord;
      const dto = plainToInstance(
        WeatherInputDto,
        {
          city: this.extractValue(record.city),
          temperature: parseFloat(this.extractValue(record.temperature) || '0'),
          temperatureUnit:
            this.extractValue(record.temperatureUnit) || 'celsius',
          windSpeed: parseFloat(this.extractValue(record.windSpeed) || '0'),
          windSpeedUnit: this.extractValue(record.windSpeedUnit) || 'ms',
          humidity: parseFloat(this.extractValue(record.humidity) || '0'),
          timestamp: this.extractValue(record.timestamp),
        },
        { enableImplicitConversion: true },
      );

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

  private extractValue(field: string[] | undefined): string | undefined {
    if (!field || !Array.isArray(field)) return undefined;
    return field[0]?.toString?.() ?? undefined;
  }
}
