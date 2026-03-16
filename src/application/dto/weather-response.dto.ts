export interface WeatherResponseDto {
  city: string;
  temperatureC: number;
  windSpeedMs: number;
  humidity: number;
  timestamp: string;
}

export interface PaginatedWeatherResponseDto {
  data: WeatherResponseDto[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
