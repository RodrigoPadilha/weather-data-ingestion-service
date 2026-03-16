import { WeatherUnitConverter } from '../../src/domain/converters/weather-unit.converter';

describe('WeatherUnitConverter', () => {
  describe('fahrenheitToCelsius', () => {
    it('should convert 32°F to 0°C', () => {
      expect(WeatherUnitConverter.fahrenheitToCelsius(32)).toBeCloseTo(0);
    });

    it('should convert 212°F to 100°C', () => {
      expect(WeatherUnitConverter.fahrenheitToCelsius(212)).toBeCloseTo(100);
    });

    it('should convert 0°F to -17.78°C', () => {
      expect(WeatherUnitConverter.fahrenheitToCelsius(0)).toBeCloseTo(
        -17.7778,
        2,
      );
    });
  });

  describe('kelvinToCelsius', () => {
    it('should convert 273.15K to 0°C', () => {
      expect(WeatherUnitConverter.kelvinToCelsius(273.15)).toBeCloseTo(0);
    });

    it('should convert 373.15K to 100°C', () => {
      expect(WeatherUnitConverter.kelvinToCelsius(373.15)).toBeCloseTo(100);
    });
  });

  describe('mphToMs', () => {
    it('should convert 1 mph to ~0.447 m/s', () => {
      expect(WeatherUnitConverter.mphToMs(1)).toBeCloseTo(0.44704, 4);
    });

    it('should convert 10 mph correctly', () => {
      expect(WeatherUnitConverter.mphToMs(10)).toBeCloseTo(4.4704, 4);
    });
  });

  describe('kmhToMs', () => {
    it('should convert 3.6 km/h to 1 m/s', () => {
      expect(WeatherUnitConverter.kmhToMs(3.6)).toBeCloseTo(1);
    });

    it('should convert 36 km/h to 10 m/s', () => {
      expect(WeatherUnitConverter.kmhToMs(36)).toBeCloseTo(10);
    });
  });
});
