# Plan: Admin CMS

## Mục tiêu
Quản trị viên tạo và quản lý khoá học, bài học, users, jobs.

## Tech
- Dùng **Payload CMS** hoặc tự xây simple admin với Next.js
- Đề xuất: **tự xây** — dùng lại components, không thêm dependency

## Route group
```
app/(admin)/
├── layout.tsx              — Sidebar admin, kiểm tra role ADMIN
├── dashboard/page.tsx      — Stats: users, enrollments, revenue
├── courses/
│   ├── page.tsx            — List courses
│   ├── new/page.tsx        — Tạo khoá học mới
│   └── [id]/
│       ├── page.tsx        — Edit course
│       └── lessons/        — Manage lessons
├── users/page.tsx          — List users, xem profile, upgrade PRO
├── jobs/page.tsx           — Approve/reject job postings
└── payments/page.tsx       — Transaction history
```

## Database thêm
```prisma
// Thêm role vào User
enum Role { USER ADMIN INSTRUCTOR }

model User {
  // ...
  role Role @default(USER)
}
```

## Course creation flow
1. Tạo Course (title, slug, thumbnail, level, price)
2. Thêm Chapters (có thể drag-drop reorder)
3. Thêm Lessons vào Chapter:
   - VIDEO: upload lên Cloudflare Stream, lấy videoUrl
   - CODE: viết starterCode + solution + testCases JSON
   - QUIZ: tạo câu hỏi trắc nghiệm
4. Preview trước khi publish

## Video upload flow
```
Admin upload video
  → Presigned URL từ Cloudflare Stream API
  → Upload trực tiếp từ browser lên Cloudflare
  → Cloudflare trả về videoId
  → Save videoUrl = `https://iframe.cloudflarestream.com/${videoId}`
```
