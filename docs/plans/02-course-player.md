# Plan: Course Player

## Mục tiêu
Xem khoá học, video player, theo dõi tiến trình, điều hướng bài học.

## Files cần tạo

```
apps/web/
├── app/(platform)/learn/
│   ├── page.tsx                     — Danh sách khoá học đã enroll
│   ├── [slug]/page.tsx              — Trang overview khoá học
│   └── [slug]/[lessonId]/page.tsx   — Trang học bài
├── components/learn/
│   ├── CourseCard.tsx               — Card khoá học (thumbnail, title, progress)
│   ├── CourseList.tsx               — Grid danh sách khoá học
│   ├── LessonSidebar.tsx            — Sidebar chapter + lesson nav
│   ├── VideoPlayer.tsx              — Cloudflare Stream player
│   ├── LessonContent.tsx            — MDX content renderer
│   ├── ProgressBar.tsx              — Thanh tiến trình khoá học
│   └── XPToast.tsx                  — Toast "+10 XP" khi hoàn thành bài
```

## Layout bài học
```
┌─────────────────────────────────────────────┐
│  Header: logo + course title + progress     │
├───────────────────────┬─────────────────────┤
│                       │                     │
│   Video / Content     │  Chapter sidebar    │
│   (chiếm 70%)         │  (30%)              │
│                       │  ✓ Bài 1            │
│                       │  ▶ Bài 2 (current)  │
│                       │  ○ Bài 3            │
├───────────────────────┴─────────────────────┤
│  [← Bài trước]              [Bài tiếp theo →]│
└─────────────────────────────────────────────┘
```

## VideoPlayer.tsx
- Dùng Cloudflare Stream iframe embed
- Auto-mark complete khi xem 80% video
- Custom controls: play/pause, seek, speed (0.75x, 1x, 1.25x, 1.5x, 2x)

## Progress tracking
- Gọi POST /api/lessons/:id/complete khi xem xong video
- Update local Zustand state ngay (optimistic)
- Hiển thị XPToast animation

## Gamification
- Checkmark animation khi bài hoàn thành
- XP counter tăng dần (số đếm animation)
- Streak counter update nếu học ngày mới
