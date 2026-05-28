# Plan: Gamification

## Hệ thống XP
- Video xong: +10 XP
- Bài code PASS: +20 XP (lần đầu)
- Quiz đúng: +5 XP/câu
- Project hoàn thành: +100 XP
- Streak bonus: +5 XP/ngày liên tiếp

## Streak System
- Học ít nhất 1 bài/ngày = giữ streak
- Mất streak nếu bỏ ngày
- Backend: update `streakLastAt` mỗi khi earn XP
- Streak freeze (PRO): 1 lần/tuần bỏ qua

## Leaderboard
- Redis Sorted Set `leaderboard:weekly` — key = userId, score = XP tuần này
- Reset mỗi thứ 2 lúc 0:00
- Hiển thị top 10 + vị trí của user hiện tại

## UI Components cần tạo
```
components/gamification/
├── XPBar.tsx           — Thanh XP + level hiện tại
├── StreakBadge.tsx      — Số ngày streak + flame icon
├── XPToast.tsx         — Toast animation "+20 XP"
├── LevelUpModal.tsx    — Modal khi lên level mới
├── Leaderboard.tsx     — Top 10 + user rank
└── AchievementBadge.tsx — Badge đặc biệt
```

## Level System
```
Level 1:   0    – 200 XP   (Newbie)
Level 2:   200  – 500 XP   (Learner)
Level 3:   500  – 1000 XP  (Coder)
Level 4:   1000 – 2000 XP  (Developer)
Level 5:   2000 – 4000 XP  (Engineer)
Level 6:   4000 – 8000 XP  (Senior Dev)
Level 7:   8000+            (DZ Master)
```

## Redis Keys
```
leaderboard:weekly           — Sorted Set: userId → weekly XP
streak:{userId}              — String: current streak count
xp:history:{userId}          — List: recent XP events (last 50)
```
