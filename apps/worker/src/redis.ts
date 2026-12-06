export function redisConnection(url = process.env.REDIS_URL ?? "redis://localhost:6379") {
  const parsed = new URL(url);

  return {
    host: parsed.hostname,
    port: parsed.port ? Number(parsed.port) : 6379,
    username: parsed.username || undefined,
    password: parsed.password || undefined,
    // BullMQ requires this to keep blocking commands alive across reconnects.
    maxRetriesPerRequest: null,
  };
}
