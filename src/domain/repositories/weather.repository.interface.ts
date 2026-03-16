import { Weather } from '../entities/weather.entity';

export interface FindByCityOptions {
  page?: number;
  limit?: number;
  from?: Date;
  to?: Date;
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
}

export interface WeatherRepository {
  save(weather: Weather): Promise<void>;
  saveMany(weather: Weather[]): Promise<void>;
  findByCity(city: string): Promise<Weather[]>;
  findByCityPaginated(
    city: string,
    options: FindByCityOptions,
  ): Promise<PaginatedResult<Weather>>;
}
