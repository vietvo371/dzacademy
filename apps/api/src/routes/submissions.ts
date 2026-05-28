import { Hono } from "hono"
import { z } from "zod"
import { db } from "../services/db"
import { runCode } from "../services/sandbox"
import { requireAuth, type AuthEnv } from "../middleware/auth"
import { rateLimit } from "../middleware/rateLimit"

export const submissionRoutes = new Hono<AuthEnv>()

// POST /api/submissions — chạy và chấm code
submissionRoutes.post("/", requireAuth, rateLimit(30, 60), async (c) => {
  const schema = z.object({
    lessonId: z.string(),
    code: z.string().max(50_000),
    language: z.enum(["javascript", "python", "go"]),
  })

  const body = await c.req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return c.json({ error: "Invalid input" }, 400)

  const { lessonId, code, language } = parsed.data
  const { userId } = c.get("user")

  const lesson = await db.lesson.findUnique({ where: { id: lessonId } })
  if (!lesson) return c.json({ error: "Lesson not found" }, 404)

  // Tạo submission với trạng thái PENDING
  const submission = await db.submission.create({
    data: { userId, lessonId, code, language, status: "PENDING" },
  })

  // Chạy sandbox async
  const result = await runCode(code, language)

  // Kiểm tra test cases nếu có
  let passed = result.exitCode === 0

  if (passed && lesson.testCases) {
    const testCases = lesson.testCases as Array<{ input: string; expectedOutput: string }>
    // TODO: chạy từng test case riêng — đơn giản hoá: so sánh stdout
    passed = testCases.every((tc) => result.stdout.trim().includes(tc.expectedOutput.trim()))
  }

  const status = result.timedOut ? "ERROR" : passed ? "PASSED" : "FAILED"

  const updated = await db.submission.update({
    where: { id: submission.id },
    data: { status, stdout: result.stdout, stderr: result.stderr, runtime: result.runtime },
  })

  // Cộng XP và update progress khi pass lần đầu
  if (status === "PASSED") {
    const alreadyPassed = await db.submission.count({
      where: { userId, lessonId, status: "PASSED", id: { not: submission.id } },
    })

    if (!alreadyPassed) {
      await Promise.all([
        db.user.update({ where: { id: userId }, data: { xp: { increment: lesson.xpReward } } }),
        db.lessonProgress.upsert({
          where: { userId_lessonId: { userId, lessonId } },
          create: { userId, lessonId, completed: true, completedAt: new Date() },
          update: { completed: true, completedAt: new Date() },
        }),
      ])
    }
  }

  return c.json({ data: updated })
})

// GET /api/submissions?lessonId=xxx — lịch sử submissions của user
submissionRoutes.get("/", requireAuth, async (c) => {
  const { lessonId } = c.req.query()
  const { userId } = c.get("user")

  const submissions = await db.submission.findMany({
    where: { userId, ...(lessonId ? { lessonId } : {}) },
    orderBy: { createdAt: "desc" },
    take: 20,
    select: { id: true, status: true, language: true, runtime: true, createdAt: true },
  })

  return c.json({ data: submissions })
})
