import { ParserFactory } from '../../src/infrastructure/factories/parser.factory';

describe('ParserFactory', () => {
  it('should return JsonWeatherParser for application/json', () => {
    const parser = ParserFactory.getParser('application/json');
    expect(parser.constructor.name).toBe('JsonWeatherParser');
  });

  it('should return XmlWeatherParser for application/xml', () => {
    const parser = ParserFactory.getParser('application/xml');
    expect(parser.constructor.name).toBe('XmlWeatherParser');
  });

  it('should return XmlWeatherParser for text/xml', () => {
    const parser = ParserFactory.getParser('text/xml');
    expect(parser.constructor.name).toBe('XmlWeatherParser');
  });

  it('should return CsvWeatherParser for text/csv', () => {
    const parser = ParserFactory.getParser('text/csv');
    expect(parser.constructor.name).toBe('CsvWeatherParser');
  });

  it('should handle content-type with charset', () => {
    const parser = ParserFactory.getParser('application/json; charset=utf-8');
    expect(parser.constructor.name).toBe('JsonWeatherParser');
  });

  it('should throw for unsupported content type', () => {
    expect(() => ParserFactory.getParser('text/plain')).toThrow(
      /Unsupported content type/,
    );
  });
});
