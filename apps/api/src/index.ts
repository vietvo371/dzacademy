import { Hono } from "hono"
import { cors } from "hono/cors"
import { logger } from "hono/logger"
import { authRoutes } from "./routes/auth"
import { courseRoutes } from "./routes/courses"
import { lessonRoutes } from "./routes/lessons"
import { submissionRoutes } from "./routes/submissions"
import { aiRoutes } from "./routes/ai"
import { projectRoutes } from "./routes/projects"

const app = new Hono()

app.use("*", logger())
app.use(
  "*",
  cors({
    origin: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    credentials: true,
  })
)

app.get("/health", (c) => c.json({ ok: true, ts: Date.now() }))

app.route("/api/auth", authRoutes)
app.route("/api/courses", courseRoutes)
app.route("/api/lessons", lessonRoutes)
app.route("/api/submissions", submissionRoutes)
app.route("/api/ai", aiRoutes)
app.route("/api/projects", projectRoutes)

app.onError((err, c) => {
  console.error(err)
  return c.json({ error: "Internal server error" }, 500)
})

export default {
  port: process.env.PORT ?? 3001,
  fetch: app.fetch,
}
