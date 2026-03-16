import { WeatherInputDto } from '../../application/dto/weather-input.dto';

export interface WeatherParser {
  parse(data: string): Promise<WeatherInputDto[]>;
}
