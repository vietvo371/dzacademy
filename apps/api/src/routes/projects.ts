import { Hono } from "hono"
import { z } from "zod"
import { db } from "../services/db"
import { requireAuth, type AuthEnv } from "../middleware/auth"

export const projectRoutes = new Hono<AuthEnv>()

// GET /api/projects?userId=xxx — portfolio public
projectRoutes.get("/", async (c) => {
  const { userId } = c.req.query()
  const projects = await db.project.findMany({
    where: { published: true, ...(userId ? { userId } : {}) },
    orderBy: { createdAt: "desc" },
    include: { user: { select: { id: true, name: true, avatar: true } } },
  })
  return c.json({ data: projects })
})

// POST /api/projects
projectRoutes.post("/", requireAuth, async (c) => {
  const schema = z.object({
    title: z.string().min(3).max(100),
    description: z.string().max(1000).optional(),
    repoUrl: z.string().url().optional(),
    demoUrl: z.string().url().optional(),
    techStack: z.array(z.string()).max(10).optional(),
    published: z.boolean().optional(),
  })

  const body = await c.req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return c.json({ error: "Invalid input" }, 400)

  const { userId } = c.get("user")
  const project = await db.project.create({ data: { userId, ...parsed.data } })
  return c.json({ data: project }, 201)
})

// PATCH /api/projects/:id
projectRoutes.patch("/:id", requireAuth, async (c) => {
  const { userId } = c.get("user")
  const project = await db.project.findUnique({ where: { id: c.req.param("id") } })
  if (!project) return c.json({ error: "Not found" }, 404)
  if (project.userId !== userId) return c.json({ error: "Forbidden" }, 403)

  const body = await c.req.json()
  const updated = await db.project.update({ where: { id: project.id }, data: body })
  return c.json({ data: updated })
})
