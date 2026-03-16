import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../../src/app.module';
import { GlobalHttpExceptionFilter } from '../../src/infrastructure/filters/http-exception.filter';

describe('Weather API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    app.useGlobalFilters(new GlobalHttpExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /weather', () => {
    it('should accept JSON file and return job id', async () => {
      const jsonContent = JSON.stringify({
        city: 'São Paulo',
        temperature: 25,
        temperatureUnit: 'celsius',
        windSpeed: 5,
        windSpeedUnit: 'ms',
        humidity: 70,
        timestamp: '2024-03-07T12:00:00Z',
      });

      const response = await request(app.getHttpServer())
        .post('/weather')
        .attach('file', Buffer.from(jsonContent), {
          filename: 'weather.json',
          contentType: 'application/json',
        })
        .expect(201);

      expect(response.body).toHaveProperty('message');
      expect(response.body).toHaveProperty('jobIds');
      expect(Array.isArray(response.body.jobIds)).toBe(true);
      expect(response.body.message).toContain('queued');
    });

    it('should return 400 when no file is uploaded', async () => {
      await request(app.getHttpServer()).post('/weather').expect(400);
    });

    it('should return 415 for unsupported format', async () => {
      await request(app.getHttpServer())
        .post('/weather')
        .attach('file', Buffer.from('plain text'), {
          filename: 'file.txt',
          contentType: 'text/plain',
        })
        .expect(415);
    });
  });

  describe('GET /weather', () => {
    it('should return 400 when city is missing', async () => {
      await request(app.getHttpServer()).get('/weather').expect(400);
    });

    it('should return data when city is provided', async () => {
      const response = await request(app.getHttpServer())
        .get('/weather')
        .query({ city: 'São Paulo' })
        .expect(200);

      expect(response.body).toHaveProperty('data');
      expect(Array.isArray(response.body.data)).toBe(true);
    });
  });
});
