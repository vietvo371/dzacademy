# Plan: Job Board

## Mục tiêu
Kết nối học viên DZAcademy với nhà tuyển dụng IT tại Việt Nam.

## Database models cần thêm
```prisma
model Job {
  id           String   @id @default(cuid())
  title        String
  company      String
  logo         String?
  location     String   // "Hà Nội" | "TP.HCM" | "Remote"
  type         JobType  // FULLTIME | PARTTIME | INTERNSHIP | FREELANCE
  level        Level    // BEGINNER | INTERMEDIATE | ADVANCED
  salary       String?  // "8–15 triệu" (text để linh hoạt)
  description  String
  requirements String[]
  techStack    String[]
  applyUrl     String
  published    Boolean  @default(false)
  expiresAt    DateTime?
  createdAt    DateTime @default(now())
}

model JobApplication {
  id        String   @id @default(cuid())
  userId    String
  jobId     String
  status    AppStatus @default(APPLIED)
  appliedAt DateTime  @default(now())
}
```

## API Routes
```
GET  /api/jobs              — list với filter: level, type, location, tech
GET  /api/jobs/:id          — chi tiết job
POST /api/jobs/:id/apply    — track application (redirect đến applyUrl)
GET  /api/jobs/my-apps      — danh sách job đã apply của user
```

## UI
```
app/(platform)/jobs/
├── page.tsx                — Job list + filter sidebar
├── [id]/page.tsx           — Job detail
└── _components/
    ├── JobCard.tsx          — Card: title, company, salary, tags
    ├── JobFilter.tsx        — Filter: level, type, location, tech
    └── ApplyButton.tsx      — Track + redirect
```

## Matching Algorithm
- So sánh `job.techStack` với skills user (từ completed courses)
- Hiển thị % match: "Bạn phù hợp 80% với job này"
- Recommend jobs dựa trên khoá học đã học

## Business Model
- Học viên: free xem và apply
- Công ty: đăng tin miễn phí (3 tin/tháng) hoặc PRO package
