/**
 * Converts temperature and wind speed to standard units:
 * - Temperature: Celsius
 * - Wind speed: meters per second
 */
export class WeatherUnitConverter {
  static fahrenheitToCelsius(fahrenheit: number): number {
    return ((fahrenheit - 32) * 5) / 9;
  }

  static kelvinToCelsius(kelvin: number): number {
    return kelvin - 273.15;
  }

  static mphToMs(mph: number): number {
    return mph * 0.44704;
  }

  static kmhToMs(kmh: number): number {
    return kmh / 3.6;
  }
}
