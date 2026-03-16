import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { WeatherParser } from './weather-parser.interface';
import { WeatherInputDto } from '../../application/dto/weather-input.dto';

export class JsonWeatherParser implements WeatherParser {
  async parse(data: string): Promise<WeatherInputDto[]> {
    const parsed = JSON.parse(data);
    const items = Array.isArray(parsed) ? parsed : [parsed];

    const dtos: WeatherInputDto[] = items.map((item: unknown) =>
      plainToInstance(WeatherInputDto, item, {
        enableImplicitConversion: true,
      }),
    );

    for (const dto of dtos) {
      const errors = await validate(dto);
      if (errors.length > 0) {
        const messages = errors
          .flatMap((e) => Object.values(e.constraints || {}))
          .join('; ');
        throw new Error(`Invalid weather data: ${messages}`);
      }
    }

    return dtos;
  }
}
