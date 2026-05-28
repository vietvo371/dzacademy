# DZAcademy — Bừng sáng tương lai 🌅

Nền tảng học lập trình tiếng Việt toàn diện bởi DZFullstack JSC.

## Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15 + TailwindCSS v4 + shadcn/ui |
| Backend | Hono.js + Bun |
| Database | PostgreSQL + Redis |
| ORM | Prisma |
| AI | Claude API (claude-sonnet-4-6) |
| Video | Cloudflare Stream |
| Storage | Cloudflare R2 |
| Sandbox | Docker |
| Hosting | Vercel (FE) + Railway (BE) |

## Cấu trúc

```
dzacademy/
├── apps/
│   ├── web/        # Next.js 15 frontend
│   └── api/        # Hono.js + Bun backend
├── packages/
│   └── types/      # Shared TypeScript types
├── docker/
│   ├── sandbox/    # Code execution containers
│   └── docker-compose.dev.yml
└── docs/
    └── plans/      # Implementation plans cho từng feature
```

## Khởi động dev

```bash
# 1. Khởi động database
docker compose -f docker/docker-compose.dev.yml up -d

# 2. Copy env
cp .env.example .env
# → Điền DATABASE_URL, ANTHROPIC_API_KEY, ...

# 3. Migrate database
bun run db:push

# 4. Chạy tất cả
bun run dev
```

## Plans

| # | Feature | File |
|---|---------|------|
| 01 | Auth Flow | [docs/plans/01-auth-flow.md](docs/plans/01-auth-flow.md) |
| 02 | Course Player | [docs/plans/02-course-player.md](docs/plans/02-course-player.md) |
| 03 | Online IDE | [docs/plans/03-online-ide.md](docs/plans/03-online-ide.md) |
| 04 | Gamification | [docs/plans/04-gamification.md](docs/plans/04-gamification.md) |
| 05 | Job Board | [docs/plans/05-job-board.md](docs/plans/05-job-board.md) |
| 06 | Payment | [docs/plans/06-payment.md](docs/plans/06-payment.md) |
| 07 | Admin CMS | [docs/plans/07-admin-cms.md](docs/plans/07-admin-cms.md) |
