import { Hono } from "hono"
import { db } from "../services/db"
import { requireAuth, type AuthEnv } from "../middleware/auth"

export const lessonRoutes = new Hono<AuthEnv>()

// GET /api/lessons/:id
lessonRoutes.get("/:id", requireAuth, async (c) => {
  const lesson = await db.lesson.findUnique({
    where: { id: c.req.param("id") },
    include: { chapter: { include: { course: { select: { id: true, slug: true, title: true } } } } },
  })

  if (!lesson) return c.json({ error: "Lesson not found" }, 404)

  // Ẩn solution
  const { solution: _, ...lessonData } = lesson
  return c.json({ data: lessonData })
})

// POST /api/lessons/:id/complete — đánh dấu hoàn thành (dùng cho bài VIDEO/QUIZ)
lessonRoutes.post("/:id/complete", requireAuth, async (c) => {
  const { userId } = c.get("user")
  const lessonId = c.req.param("id")

  const lesson = await db.lesson.findUnique({ where: { id: lessonId } })
  if (!lesson) return c.json({ error: "Lesson not found" }, 404)

  await db.lessonProgress.upsert({
    where: { userId_lessonId: { userId, lessonId } },
    create: { userId, lessonId, completed: true, completedAt: new Date() },
    update: { completed: true, completedAt: new Date() },
  })

  await db.user.update({ where: { id: userId }, data: { xp: { increment: lesson.xpReward } } })

  return c.json({ data: { ok: true, xpEarned: lesson.xpReward } })
})
