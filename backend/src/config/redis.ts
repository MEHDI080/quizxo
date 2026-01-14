import Redis from 'ioredis';

// Allow disabling Redis in development by setting REDIS_ENABLED=false
const redisEnabled = (process.env.REDIS_ENABLED ?? 'true').toLowerCase() !== 'false';

// Helper to create a no-op redis-like client to avoid runtime errors when Redis is disabled/unavailable
function createNoopClient() {
  const noop: any = {
    on: (_: string, __?: any) => {},
    once: (_: string, __?: any) => {},
    get: async (_: string) => null,
    setex: async (_: string, _ttl: number, _value: string) => 'OK',
    set: async (_: string, _value: string) => 'OK',
    del: async (_: string | string[]) => 0,
    keys: async (_: string) => [] as string[],
    quit: async () => {},
  };
  return noop;
}

let redisClient: any;

if (!redisEnabled) {
  console.log('⚠️ Redis disabled via REDIS_ENABLED=false — using noop cache client');
  redisClient = createNoopClient();
} else if (process.env.REDIS_URL) {
  // Use full connection string if provided
  redisClient = new Redis(process.env.REDIS_URL);
  redisClient.on('connect', () => console.log('✅ Redis connected successfully'));
  redisClient.on('error', (err: any) => console.error('❌ Redis connection error:', err));
} else {
  // Use host/port configuration
  try {
    redisClient = new Redis({
      host: process.env.REDIS_HOST || '127.0.0.1',
      port: Number(process.env.REDIS_PORT || 6379),
      password: process.env.REDIS_PASSWORD || undefined,
      retryStrategy: (times) => Math.min(times * 50, 2000),
    });
    redisClient.on('connect', () => console.log('✅ Redis connected successfully'));
    redisClient.on('error', (err: any) => console.error('❌ Redis connection error:', err));
  } catch (err) {
    console.error('❌ Failed to initialize Redis client, falling back to noop client', err);
    redisClient = createNoopClient();
  }
}

export default redisClient;

export async function setCache(key: string, value: any, expiresIn: number = 3600) {
  await redisClient.setex(key, expiresIn, JSON.stringify(value));
}

export async function getCache(key: string): Promise<any | null> {
  const data = await redisClient.get(key);
  return data ? JSON.parse(data) : null;
}

export async function deleteCache(key: string) {
  await redisClient.del(key);
}

export async function clearCache(pattern: string = '*') {
  const keys = await redisClient.keys(pattern);
  if (keys.length > 0) {
    await redisClient.del(...keys);
  }
}
