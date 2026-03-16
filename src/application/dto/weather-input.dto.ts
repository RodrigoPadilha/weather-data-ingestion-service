import {
  IsString,
  IsNumber,
  IsIn,
  IsDateString,
  Min,
  Max,
  IsNotEmpty,
} from 'class-validator';

export const TEMPERATURE_UNITS = [
  'celsius',
  'c',
  'fahrenheit',
  'f',
  'kelvin',
  'k',
] as const;
export const WIND_SPEED_UNITS = ['ms', 'm/s', 'mph', 'kmh', 'km/h'] as const;

export type TemperatureUnit = (typeof TEMPERATURE_UNITS)[number];
export type WindSpeedUnit = (typeof WIND_SPEED_UNITS)[number];

export class WeatherInputDto {
  @IsString()
  @IsNotEmpty()
  city: string;

  @IsNumber()
  temperature: number;

  @IsString()
  @IsIn(TEMPERATURE_UNITS, {
    message:
      'temperatureUnit must be one of: celsius, c, fahrenheit, f, kelvin, k',
  })
  temperatureUnit: string;

  @IsNumber()
  @Min(0, { message: 'windSpeed cannot be negative' })
  windSpeed: number;

  @IsString()
  @IsIn(WIND_SPEED_UNITS, {
    message: 'windSpeedUnit must be one of: ms, m/s, mph, kmh, km/h',
  })
  windSpeedUnit: string;

  @IsNumber()
  @Min(0, { message: 'humidity must be between 0 and 100' })
  @Max(100, { message: 'humidity must be between 0 and 100' })
  humidity: number;

  @IsDateString()
  timestamp: string;
}
