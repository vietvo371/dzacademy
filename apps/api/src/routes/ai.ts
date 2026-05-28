import { Hono } from "hono"
import { z } from "zod"
import { streamText } from "hono/streaming"
import { db } from "../services/db"
import { streamMentorResponse, reviewCode } from "../services/claude"
import { requireAuth, type AuthEnv } from "../middleware/auth"
import { rateLimit } from "../middleware/rateLimit"

export const aiRoutes = new Hono<AuthEnv>()

// POST /api/ai/mentor — AI Mentor streaming
aiRoutes.post("/mentor", requireAuth, rateLimit(20, 60), async (c) => {
  const schema = z.object({
    lessonId: z.string(),
    userCode: z.string().max(10_000),
    question: z.string().max(500),
  })

  const body = await c.req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return c.json({ error: "Invalid input" }, 400)

  const { lessonId, userCode, question } = parsed.data

  const lesson = await db.lesson.findUnique({ where: { id: lessonId } })
  if (!lesson) return c.json({ error: "Lesson not found" }, 404)

  const lessonContent = lesson.content ? JSON.stringify(lesson.content) : lesson.title

  return streamText(c, async (stream) => {
    const anthropicStream = await streamMentorResponse({
      lessonTitle: lesson.title,
      lessonContent,
      starterCode: lesson.starterCode ?? undefined,
      userCode,
      question,
    })

    for await (const event of anthropicStream) {
      if (event.type === "content_block_delta" && event.delta.type === "text_delta") {
        await stream.write(event.delta.text)
      }
    }
  })
})

// POST /api/ai/review — Code review
aiRoutes.post("/review", requireAuth, rateLimit(10, 60), async (c) => {
  const schema = z.object({
    code: z.string().max(10_000),
    language: z.string(),
    taskDescription: z.string().max(500),
  })

  const body = await c.req.json()
  const parsed = schema.safeParse(body)
  if (!parsed.success) return c.json({ error: "Invalid input" }, 400)

  const result = await reviewCode(parsed.data.code, parsed.data.language, parsed.data.taskDescription)
  return c.json({ data: result })
})
