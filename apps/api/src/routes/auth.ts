import { Hono } from "hono"
import { z } from "zod"
import { SignJWT, jwtVerify } from "jose"
import { db } from "../services/db"
import { rateLimit } from "../middleware/rateLimit"
import { requireAuth, type AuthEnv } from "../middleware/auth"

export const authRoutes = new Hono<AuthEnv>()

const accessSecret = new TextEncoder().encode(process.env.JWT_SECRET!)
const refreshSecret = new TextEncoder().encode(process.env.JWT_REFRESH_SECRET!)

async function hashPassword(password: string): Promise<string> {
  return Bun.password.hash(password, { algorithm: "bcrypt", cost: 12 })
}

async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return Bun.password.verify(password, hash)
}

async function signTokens(userId: string, email: string, plan: string) {
  const accessToken = await new SignJWT({ userId, email, plan })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("15m")
    .sign(accessSecret)

  const refreshToken = await new SignJWT({ userId })
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("30d")
    .sign(refreshSecret)

  return { accessToken, refreshToken }
}

// POST /api/auth/register
authRoutes.post("/register", rateLimit(5, 60), async (c) => {
  const schema = z.object({
    name: z.string().min(2).max(50),
    email: z.string().email(),
    password: z.string().min(8).max(100),
  })

  const body = await c.req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return c.json({ error: "Invalid input", details: parsed.error.flatten() }, 400)

  const { name, email, password } = parsed.data

  const exists = await db.user.findUnique({ where: { email } })
  if (exists) return c.json({ error: "Email already in use" }, 409)

  const passwordHash = await hashPassword(password)
  const user = await db.user.create({ data: { name, email, passwordHash } })
  const { accessToken, refreshToken } = await signTokens(user.id, user.email, user.plan)

  await db.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
  })

  return c.json({ data: { accessToken, refreshToken, user: { id: user.id, name: user.name, email: user.email, plan: user.plan } } }, 201)
})

// POST /api/auth/login
authRoutes.post("/login", rateLimit(10, 60), async (c) => {
  const schema = z.object({
    email: z.string().email(),
    password: z.string(),
  })

  const body = await c.req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return c.json({ error: "Invalid input" }, 400)

  const { email, password } = parsed.data
  const user = await db.user.findUnique({ where: { email } })
  if (!user) return c.json({ error: "Invalid credentials" }, 401)

  const valid = await verifyPassword(password, user.passwordHash)
  if (!valid) return c.json({ error: "Invalid credentials" }, 401)

  const { accessToken, refreshToken } = await signTokens(user.id, user.email, user.plan)

  await db.refreshToken.create({
    data: { token: refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
  })

  return c.json({ data: { accessToken, refreshToken, user: { id: user.id, name: user.name, email: user.email, plan: user.plan, xp: user.xp, streak: user.streak } } })
})

// POST /api/auth/refresh
authRoutes.post("/refresh", async (c) => {
  const body = await c.req.json()
  const { refreshToken } = body

  if (!refreshToken) return c.json({ error: "Missing refresh token" }, 400)

  try {
    const { payload } = await jwtVerify(refreshToken, refreshSecret)
    const stored = await db.refreshToken.findUnique({ where: { token: refreshToken } })
    if (!stored || stored.expiresAt < new Date()) return c.json({ error: "Invalid refresh token" }, 401)

    const user = await db.user.findUnique({ where: { id: payload.userId as string } })
    if (!user) return c.json({ error: "User not found" }, 401)

    await db.refreshToken.delete({ where: { token: refreshToken } })
    const tokens = await signTokens(user.id, user.email, user.plan)

    await db.refreshToken.create({
      data: { token: tokens.refreshToken, userId: user.id, expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) },
    })

    return c.json({ data: tokens })
  } catch {
    return c.json({ error: "Invalid refresh token" }, 401)
  }
})

// GET /api/auth/me
authRoutes.get("/me", requireAuth, async (c) => {
  const { userId } = c.get("user")
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, avatar: true, xp: true, streak: true, plan: true, createdAt: true },
  })
  if (!user) return c.json({ error: "User not found" }, 404)
  return c.json({ data: user })
})

// POST /api/auth/logout
authRoutes.post("/logout", requireAuth, async (c) => {
  const body = await c.req.json()
  const { refreshToken } = body
  if (refreshToken) {
    await db.refreshToken.deleteMany({ where: { token: refreshToken } }).catch(() => {})
  }
  return c.json({ data: { ok: true } })
})
