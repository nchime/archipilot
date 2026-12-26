import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/theme/ThemeProvider";
import { LocaleProvider } from "@/components/i18n/LocaleProvider";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL || "https://archipilot-three.vercel.app";

const title = "ArchiPilot — AWS 아키텍처 구성도 스튜디오";
const description =
  "검증된 AWS 아키텍처 프리셋 9종을 선택해 커스텀 편집·스마트 리소스 자동 연결하고 PNG, SVG, PDF 리포트, draw.io, Mermaid로 즉시 내보내는 웹 스튜디오";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  keywords: [
    "AWS",
    "클라우드 아키텍처",
    "아키텍처 구성도",
    "ArchiPilot",
    "AWS Architecture",
    "draw.io",
    "Mermaid",
    "클라우드 설계",
  ],
  authors: [{ name: "nchime", url: "https://nchime.github.io" }],
  creator: "nchime",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    shortcut: "/favicon.svg",
    apple: "/favicon.svg",
  },
  openGraph: {
    type: "website",
    locale: "ko_KR",
    siteName: "ArchiPilot",
    title,
    description,
    url: "/",
    images: [
      {
        url: "/og-image.jpg",
        width: 1269,
        height: 961,
        alt: "ArchiPilot — AWS 아키텍처 구성도 스튜디오 미리보기",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og-image.jpg"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <body className="antialiased">
        <LocaleProvider>
          <ThemeProvider>{children}</ThemeProvider>
        </LocaleProvider>
      </body>
    </html>
  );
}
