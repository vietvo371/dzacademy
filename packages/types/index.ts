// ─── User ───────────────────────────────────────────────────────────────────

export type Plan = "FREE" | "PRO"

export interface User {
  id: string
  email: string
  name: string
  avatar?: string
  xp: number
  streak: number
  plan: Plan
  createdAt: string
}

// ─── Course ──────────────────────────────────────────────────────────────────

export type Level = "BEGINNER" | "INTERMEDIATE" | "ADVANCED"
export type LessonType = "VIDEO" | "CODE" | "QUIZ" | "PROJECT"
export type SubmissionStatus = "PENDING" | "RUNNING" | "PASSED" | "FAILED" | "ERROR"

export interface Course {
  id: string
  slug: string
  title: string
  description: string
  thumbnail?: string
  level: Level
  price: number
  published: boolean
  chaptersCount?: number
  enrollmentsCount?: number
}

export interface Chapter {
  id: string
  title: string
  order: number
  courseId: string
  lessons: Lesson[]
}

export interface Lesson {
  id: string
  title: string
  order: number
  type: LessonType
  videoUrl?: string
  content?: unknown
  starterCode?: string
  chapterId: string
}

// ─── Enrollment ───────────────────────────────────────────────────────────────

export interface Enrollment {
  id: string
  userId: string
  courseId: string
  progress: number
  enrolledAt: string
}

// ─── Submission ──────────────────────────────────────────────────────────────

export interface Submission {
  id: string
  userId: string
  lessonId: string
  code: string
  language: string
  status: SubmissionStatus
  stdout?: string
  stderr?: string
  runtime?: number
  memory?: number
  createdAt: string
}

// ─── API ─────────────────────────────────────────────────────────────────────

export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface ApiError {
  error: string
  code?: string
}

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
  hasNext: boolean
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthTokens {
  accessToken: string
  refreshToken: string
}

export interface JwtPayload {
  userId: string
  email: string
  plan: Plan
}
