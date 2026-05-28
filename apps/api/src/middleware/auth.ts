import { createMiddleware } from "hono/factory"
import { jwtVerify } from "jose"
import type { JwtPayload } from "@dz/types"

const secret = new TextEncoder().encode(process.env.JWT_SECRET!)

export type AuthEnv = {
  Variables: { user: JwtPayload }
}

export const requireAuth = createMiddleware<AuthEnv>(async (c, next) => {
  const header = c.req.header("Authorization")
  if (!header?.startsWith("Bearer ")) {
    return c.json({ error: "Unauthorized" }, 401)
  }

  try {
    const { payload } = await jwtVerify(header.slice(7), secret)
    c.set("user", payload as unknown as JwtPayload)
    await next()
  } catch {
    return c.json({ error: "Invalid or expired token" }, 401)
  }
})
