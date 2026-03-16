import { Injectable } from '@nestjs/common';
import { Weather } from '../../domain/entities/weather.entity';
import { WeatherRepository } from '../../domain/repositories/weather.repository.interface';
import { WeatherUnitConverter } from '../../domain/converters/weather-unit.converter';
import {
  WeatherInputDto,
  TemperatureUnit,
  WindSpeedUnit,
} from '../dto/weather-input.dto';

@Injectable()
export class IngestWeatherUseCase {
  constructor(private readonly weatherRepository: WeatherRepository) {}

  async execute(inputs: WeatherInputDto[]): Promise<void> {
    if (inputs.length === 0) {
      return;
    }

    const normalized: Weather[] = inputs.map((input) =>
      this.normalizeToWeather(input),
    );

    if (normalized.length === 1) {
      await this.weatherRepository.save(normalized[0]);
    } else {
      await this.weatherRepository.saveMany(normalized);
    }
  }

  private normalizeToWeather(input: WeatherInputDto): Weather {
    const temperatureC = this.toCelsius(
      input.temperature,
      input.temperatureUnit as TemperatureUnit,
    );
    const windSpeedMs = this.toMs(
      input.windSpeed,
      input.windSpeedUnit as WindSpeedUnit,
    );

    return {
      city: input.city,
      temperatureC,
      windSpeedMs,
      humidity: input.humidity,
      timestamp: new Date(input.timestamp),
    };
  }

  private toCelsius(value: number, unit: TemperatureUnit): number {
    const normalized = unit.toLowerCase();
    switch (normalized) {
      case 'celsius':
      case 'c':
        return value;
      case 'fahrenheit':
      case 'f':
        return WeatherUnitConverter.fahrenheitToCelsius(value);
      case 'kelvin':
      case 'k':
        return WeatherUnitConverter.kelvinToCelsius(value);
      default:
        return value;
    }
  }

  private toMs(value: number, unit: WindSpeedUnit): number {
    const normalized = unit.toLowerCase();
    switch (normalized) {
      case 'ms':
      case 'm/s':
        return value;
      case 'mph':
        return WeatherUnitConverter.mphToMs(value);
      case 'kmh':
      case 'km/h':
        return WeatherUnitConverter.kmhToMs(value);
      default:
        return value;
    }
  }
}
