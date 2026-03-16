import { WeatherParser } from '../parsers/weather-parser.interface';
import { JsonWeatherParser } from '../parsers/json-weather.parser';
import { XmlWeatherParser } from '../parsers/xml-weather.parser';
import { CsvWeatherParser } from '../parsers/csv-weather.parser';

const CONTENT_TYPE_MAP: Record<string, () => WeatherParser> = {
  'application/json': () => new JsonWeatherParser(),
  'application/xml': () => new XmlWeatherParser(),
  'text/xml': () => new XmlWeatherParser(),
  'text/csv': () => new CsvWeatherParser(),
};

export class ParserFactory {
  static getParser(contentType: string): WeatherParser {
    const normalized = contentType.split(';')[0].trim().toLowerCase();
    const factory = CONTENT_TYPE_MAP[normalized];

    if (!factory) {
      throw new Error(`Unsupported content type: ${contentType}`);
    }

    return factory();
  }
}
