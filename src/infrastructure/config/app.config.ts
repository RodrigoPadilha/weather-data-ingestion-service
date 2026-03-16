import { registerAs } from '@nestjs/config';

export default registerAs('app', () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  batchSize: parseInt(process.env.BATCH_SIZE || '10', 10),
  supportedContentTypes: (
    process.env.SUPPORTED_CONTENT_TYPES ||
    'application/json,application/xml,text/xml,text/csv'
  ).split(','),
  queue: {
    attempts: parseInt(process.env.QUEUE_ATTEMPTS || '3', 10),
    backoffDelay: parseInt(process.env.QUEUE_BACKOFF_DELAY || '1000', 10),
  },
  upload: {
    dir: process.env.UPLOAD_DIR || './temp/uploads',
    maxSize: parseInt(process.env.UPLOAD_MAX_SIZE || '10485760', 10), // 10MB
  },
  throttler: {
    ttl: parseInt(process.env.THROTTLE_TTL || '60', 10),
    limit: parseInt(process.env.THROTTLE_LIMIT || '10', 10),
  },
}));
