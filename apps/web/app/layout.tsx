import type { Metadata } from "next"
import { Inter } from "next/font/google"
import "./globals.css"
import { Providers } from "@/components/shared/Providers"

const inter = Inter({ subsets: ["latin", "vietnamese"] })

export const metadata: Metadata = {
  title: { default: "DZAcademy — Bừng sáng tương lai", template: "%s | DZAcademy" },
  description: "Nền tảng học lập trình tiếng Việt toàn diện. Học code, làm dự án thật, có việc làm tốt.",
  openGraph: {
    type: "website",
    locale: "vi_VN",
    siteName: "DZAcademy",
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi" className="dark">
      <body className={`${inter.className} bg-[#0A0A0A] text-white antialiased`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
