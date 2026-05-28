# Plan: Auth Flow

## Mục tiêu
Đăng ký, đăng nhập, refresh token, bảo vệ route.

## Files cần tạo

```
apps/web/
├── app/(auth)/
│   ├── login/page.tsx          — Form login, redirect sau login
│   ├── register/page.tsx       — Form đăng ký
│   └── layout.tsx              — Layout centered, gradient bg
├── components/
│   ├── auth/LoginForm.tsx      — Email + password + submit
│   ├── auth/RegisterForm.tsx   — Name + email + password
│   └── auth/AuthGuard.tsx      — HOC bảo vệ route cần login
├── lib/
│   └── stores/authStore.ts     — Zustand store: user, setUser, logout
└── middleware.ts               — Next.js middleware kiểm tra token
```

## Chi tiết implement

### authStore.ts (Zustand)
```ts
interface AuthStore {
  user: User | null
  setUser: (user: User | null) => void
  logout: () => void
}
```

### middleware.ts
- Đọc access_token từ cookie (set khi login)
- Nếu route thuộc (platform) mà không có token → redirect /login
- Nếu route thuộc (auth) mà có token → redirect /learn

### LoginForm flow
1. Submit → call login() từ lib/auth.ts
2. Lưu token vào localStorage + cookie (httponly không set được từ client, dùng cookie thường cho middleware)
3. setUser(user) vào Zustand
4. redirect → /learn

## Lưu ý
- Access token: 15 phút, lưu memory/localStorage
- Refresh token: 30 ngày, lưu localStorage
- Middleware Next.js đọc cookie `dz_token` để auth server-side
- Không dùng next-auth — tự control hoàn toàn
