import { Hono } from "hono"
import { db } from "../services/db"
import { requireAuth, type AuthEnv } from "../middleware/auth"

export const courseRoutes = new Hono<AuthEnv>()

// GET /api/courses — danh sách khoá học public
courseRoutes.get("/", async (c) => {
  const { level, page = "1", limit = "12" } = c.req.query()

  const where = {
    published: true,
    ...(level ? { level: level as never } : {}),
  }

  const [courses, total] = await Promise.all([
    db.course.findMany({
      where,
      skip: (Number(page) - 1) * Number(limit),
      take: Number(limit),
      select: {
        id: true, slug: true, title: true, description: true,
        thumbnail: true, level: true, price: true,
        _count: { select: { chapters: true, enrollments: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    db.course.count({ where }),
  ])

  return c.json({
    data: courses,
    total,
    page: Number(page),
    limit: Number(limit),
    hasNext: Number(page) * Number(limit) < total,
  })
})

// GET /api/courses/:slug — chi tiết khoá học
courseRoutes.get("/:slug", async (c) => {
  const course = await db.course.findUnique({
    where: { slug: c.req.param("slug"), published: true },
    include: {
      chapters: {
        orderBy: { order: "asc" },
        include: {
          lessons: {
            orderBy: { order: "asc" },
            select: { id: true, title: true, type: true, duration: true, xpReward: true },
          },
        },
      },
      _count: { select: { enrollments: true } },
    },
  })

  if (!course) return c.json({ error: "Course not found" }, 404)
  return c.json({ data: course })
})

// POST /api/courses/:slug/enroll
courseRoutes.post("/:slug/enroll", requireAuth, async (c) => {
  const { userId } = c.get("user")

  const course = await db.course.findUnique({ where: { slug: c.req.param("slug"), published: true } })
  if (!course) return c.json({ error: "Course not found" }, 404)

  const existing = await db.enrollment.findUnique({ where: { userId_courseId: { userId, courseId: course.id } } })
  if (existing) return c.json({ data: existing })

  const enrollment = await db.enrollment.create({ data: { userId, courseId: course.id } })
  return c.json({ data: enrollment }, 201)
})

// GET /api/courses/:slug/progress
courseRoutes.get("/:slug/progress", requireAuth, async (c) => {
  const { userId } = c.get("user")

  const course = await db.course.findUnique({
    where: { slug: c.req.param("slug") },
    include: { chapters: { include: { lessons: { select: { id: true } } } } },
  })
  if (!course) return c.json({ error: "Course not found" }, 404)

  const lessonIds = course.chapters.flatMap((ch) => ch.lessons.map((l) => l.id))
  const completed = await db.lessonProgress.count({ where: { userId, lessonId: { in: lessonIds }, completed: true } })

  return c.json({ data: { total: lessonIds.length, completed, percent: lessonIds.length ? Math.round((completed / lessonIds.length) * 100) : 0 } })
})
