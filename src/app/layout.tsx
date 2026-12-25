import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ArchiPilot — AWS 아키텍처 구성도 스튜디오",
  description:
    "자주 사용하는 AWS 아키텍처 프리셋을 선택해 편집하고 PNG, SVG, PDF, draw.io, Mermaid로 내보내는 웹 스튜디오",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
