import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI Hook Lab — 爆款开头生成器",
  description: "输入主题，AI 一次生成 10 种不同风格的爆款 hook，支持小红书、抖音、B站、YouTube、X",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN" className="dark">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
