import { CsvWeatherParser } from '../../src/infrastructure/parsers/csv-weather.parser';

describe('CsvWeatherParser', () => {
  const parser = new CsvWeatherParser();

  it('should parse CSV with standard headers', async () => {
    const data = `city,temperature,temperatureUnit,windSpeed,windSpeedUnit,humidity,timestamp
São Paulo,25,celsius,5,ms,70,2024-03-07T12:00:00Z`;

    const result = await parser.parse(data);
    expect(result).toHaveLength(1);
    expect(result[0].city).toBe('São Paulo');
    expect(result[0].temperature).toBe(25);
    expect(result[0].humidity).toBe(70);
  });

  it('should parse multiple CSV rows', async () => {
    const data = `city,temperature,temperatureUnit,windSpeed,windSpeedUnit,humidity,timestamp
Rio,30,c,10,kmh,80,2024-03-07T14:00:00Z
Belo Horizonte,22,celsius,3,ms,65,2024-03-07T15:00:00Z`;

    const result = await parser.parse(data);
    expect(result).toHaveLength(2);
    expect(result[0].city).toBe('Rio');
    expect(result[1].city).toBe('Belo Horizonte');
  });

  it('should handle alternative column names', async () => {
    const data = `city,temp,temp_unit,wind_speed,wind_speed_unit,humidity,date
Curitiba,18,celsius,4,ms,75,2024-03-07T10:00:00Z`;

    const result = await parser.parse(data);
    expect(result).toHaveLength(1);
    expect(result[0].city).toBe('Curitiba');
    expect(result[0].temperature).toBe(18);
  });

  it('should throw on invalid humidity', async () => {
    const data = `city,temperature,temperatureUnit,windSpeed,windSpeedUnit,humidity,timestamp
SP,25,celsius,5,ms,150,2024-03-07T12:00:00Z`;

    await expect(parser.parse(data)).rejects.toThrow(/Invalid/);
  });
});
