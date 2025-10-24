import Redis from "ioredis";
import dotenv from "dotenv";

dotenv.config();

// Redis client for general caching
export const redis = new Redis({
  host: process.env.REDIS_HOST || "localhost",
  port: Number(process.env.REDIS_PORT) || 6379,
  password: process.env.REDIS_PASSWORD || undefined,
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  maxRetriesPerRequest: null,
});

// Redis client for BullMQ queues
export const queueRedis = new Redis({
  host: process.env.QUEUE_REDIS_HOST || "localhost",
  port: Number(process.env.QUEUE_REDIS_PORT) || 6379,
  password: process.env.QUEUE_REDIS_PASSWORD || undefined,
  retryDelayOnFailover: 100,
  enableReadyCheck: false,
  maxRetriesPerRequest: null,
});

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
