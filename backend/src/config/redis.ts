import Redis, { RedisOptions } from "ioredis";
import dotenv from "dotenv";

dotenv.config();

// Helper function for retry strategy (ms delay between retries)
const retryStrategy = (times: number) => Math.min(times * 50, 2000);

// Build Redis options safely
const createRedisOptions = (host: string, port: number, password?: string): RedisOptions => ({
  host,
  port,
  ...(password ? { password } : {}), // include password only if defined
  enableReadyCheck: false,
  maxRetriesPerRequest: null,
  retryStrategy,
});

// Redis client for general caching
export const redis = new Redis(
  createRedisOptions(
    process.env.REDIS_HOST || "localhost",
    Number(process.env.REDIS_PORT) || 6379,
    process.env.REDIS_PASSWORD
  )
);

// Redis client for BullMQ queues
export const queueRedis = new Redis(
  createRedisOptions(
    process.env.QUEUE_REDIS_HOST || "localhost",
    Number(process.env.QUEUE_REDIS_PORT) || 6379,
    process.env.QUEUE_REDIS_PASSWORD
  )
);

// Test Redis connection
redis.on("connect", () => {
  console.log("✅ Redis connected successfully");
});

redis.on("error", (err) => {
  console.error("❌ Redis connection error:", err);
});

queueRedis.on("connect", () => {
  console.log("✅ Queue Redis connected successfully");
});

queueRedis.on("error", (err) => {
  console.error("❌ Queue Redis connection error:", err);
});

export default redis;
