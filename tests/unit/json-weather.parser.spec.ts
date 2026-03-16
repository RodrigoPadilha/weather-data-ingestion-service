import { JsonWeatherParser } from '../../src/infrastructure/parsers/json-weather.parser';

describe('JsonWeatherParser', () => {
  const parser = new JsonWeatherParser();

  it('should parse single JSON object', async () => {
    const data = JSON.stringify({
      city: 'São Paulo',
      temperature: 25,
      temperatureUnit: 'celsius',
      windSpeed: 5,
      windSpeedUnit: 'ms',
      humidity: 70,
      timestamp: '2024-03-07T12:00:00Z',
    });

    const result = await parser.parse(data);
    expect(result).toHaveLength(1);
    expect(result[0].city).toBe('São Paulo');
    expect(result[0].temperature).toBe(25);
    expect(result[0].temperatureUnit).toBe('celsius');
    expect(result[0].windSpeed).toBe(5);
    expect(result[0].windSpeedUnit).toBe('ms');
    expect(result[0].humidity).toBe(70);
    expect(result[0].timestamp).toBe('2024-03-07T12:00:00Z');
  });

  it('should parse JSON array', async () => {
    const data = JSON.stringify([
      {
        city: 'Rio',
        temperature: 30,
        temperatureUnit: 'c',
        windSpeed: 10,
        windSpeedUnit: 'kmh',
        humidity: 80,
        timestamp: '2024-03-07T14:00:00Z',
      },
    ]);

    const result = await parser.parse(data);
    expect(result).toHaveLength(1);
    expect(result[0].city).toBe('Rio');
    expect(result[0].temperature).toBe(30);
  });

  it('should throw on invalid temperature unit', async () => {
    const data = JSON.stringify({
      city: 'SP',
      temperature: 25,
      temperatureUnit: 'invalid',
      windSpeed: 5,
      windSpeedUnit: 'ms',
      humidity: 50,
      timestamp: '2024-03-07T12:00:00Z',
    });

    await expect(parser.parse(data)).rejects.toThrow(/temperatureUnit/);
  });

  it('should throw on invalid humidity', async () => {
    const data = JSON.stringify({
      city: 'SP',
      temperature: 25,
      temperatureUnit: 'celsius',
      windSpeed: 5,
      windSpeedUnit: 'ms',
      humidity: 150,
      timestamp: '2024-03-07T12:00:00Z',
    });

    await expect(parser.parse(data)).rejects.toThrow(/humidity/);
  });
});
