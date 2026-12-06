export function redisConnection(url = process.env.REDIS_URL ?? "redis://localhost:6379") {
  const parsed = new URL(url);

  return {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 6379,
    username: parsed.username || undefined,
    password: parsed.password || undefined,
    // BullMQ needs blocking commands to survive reconnects, so it opts out of ioredis retry limits.
    maxRetriesPerRequest: null,
  };
}
