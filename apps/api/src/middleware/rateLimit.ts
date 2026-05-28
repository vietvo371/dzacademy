import { createMiddleware } from "hono/factory"
import { redis } from "../services/redis"

export function rateLimit(limit: number, windowSec: number) {
  return createMiddleware(async (c, next) => {
    const ip = c.req.header("x-forwarded-for") ?? "unknown"
    const key = `rl:${c.req.path}:${ip}`

    const count = await redis.incr(key)
    if (count === 1) await redis.expire(key, windowSec)

    if (count > limit) {
      return c.json({ error: "Too many requests" }, 429)
    }

    await next()
  })
}
