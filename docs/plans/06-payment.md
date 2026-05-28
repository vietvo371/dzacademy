# Plan: Payment & Subscription

## Pricing
- FREE: 3 khoá học miễn phí, AI Mentor 5 lần/ngày
- PRO: 149.000 VNĐ/tháng hoặc 999.000 VNĐ/năm — unlimited

## Payment Gateway
**Chọn: VNPay + MoMo** (phổ biến nhất VN)

Backup: Stripe (cho user nước ngoài)

## Flow
```
User click "Nâng PRO"
  → Chọn gói (tháng/năm)
  → Chọn phương thức (VNPay / MoMo / Thẻ)
  → Redirect sang cổng thanh toán
  → Callback webhook → verify → update user.plan = PRO
  → Gửi email xác nhận
```

## Database models cần thêm
```prisma
model Payment {
  id            String        @id @default(cuid())
  userId        String
  amount        Int           // VNĐ
  currency      String        @default("VND")
  provider      String        // "vnpay" | "momo" | "stripe"
  providerTxId  String        @unique
  status        PaymentStatus // PENDING | SUCCESS | FAILED | REFUNDED
  plan          Plan
  duration      Int           // months
  createdAt     DateTime      @default(now())
  user          User          @relation(...)
}
```

## API Routes
```
POST /api/payments/create-order   — tạo đơn hàng, redirect URL
POST /api/payments/vnpay/callback — webhook VNPay
POST /api/payments/momo/callback  — webhook MoMo
GET  /api/payments/history        — lịch sử thanh toán của user
```

## Lưu ý
- Verify checksum từ VNPay/MoMo trước khi update DB
- Idempotency: nếu webhook gọi 2 lần không update 2 lần
- Gửi invoice qua email (Resend)
- VAT 10% nếu xuất hóa đơn cho doanh nghiệp
