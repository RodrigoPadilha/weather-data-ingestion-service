import { XmlWeatherParser } from '../../src/infrastructure/parsers/xml-weather.parser';

describe('XmlWeatherParser', () => {
  const parser = new XmlWeatherParser();

  it('should parse XML with record element', async () => {
    const data = `
      <weather>
        <record>
          <city>São Paulo</city>
          <temperature>25</temperature>
          <temperatureUnit>celsius</temperatureUnit>
          <windSpeed>5</windSpeed>
          <windSpeedUnit>ms</windSpeedUnit>
          <humidity>70</humidity>
          <timestamp>2024-03-07T12:00:00Z</timestamp>
        </record>
      </weather>
    `;

    const result = await parser.parse(data);
    expect(result).toHaveLength(1);
    expect(result[0].city).toBe('São Paulo');
    expect(result[0].temperature).toBe(25);
    expect(result[0].humidity).toBe(70);
  });

  it('should parse multiple records', async () => {
    const data = `
      <root>
        <record>
          <city>Rio</city>
          <temperature>30</temperature>
          <temperatureUnit>c</temperatureUnit>
          <windSpeed>10</windSpeed>
          <windSpeedUnit>kmh</windSpeedUnit>
          <humidity>80</humidity>
          <timestamp>2024-03-07T14:00:00Z</timestamp>
        </record>
        <record>
          <city>Belo Horizonte</city>
          <temperature>22</temperature>
          <temperatureUnit>celsius</temperatureUnit>
          <windSpeed>3</windSpeed>
          <windSpeedUnit>ms</windSpeedUnit>
          <humidity>65</humidity>
          <timestamp>2024-03-07T15:00:00Z</timestamp>
        </record>
      </root>
    `;

    const result = await parser.parse(data);
    expect(result).toHaveLength(2);
    expect(result[0].city).toBe('Rio');
    expect(result[1].city).toBe('Belo Horizonte');
  });

  it('should throw on invalid data', async () => {
    const data = `
      <weather>
        <record>
          <city>SP</city>
          <temperature>25</temperature>
          <temperatureUnit>invalid</temperatureUnit>
          <windSpeed>5</windSpeed>
          <windSpeedUnit>ms</windSpeedUnit>
          <humidity>50</humidity>
          <timestamp>2024-03-07T12:00:00Z</timestamp>
        </record>
      </weather>
    `;

    await expect(parser.parse(data)).rejects.toThrow(/Invalid/);
  });
});
