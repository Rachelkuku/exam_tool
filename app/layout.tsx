import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "재무분석_보고서.xlsx - Microsoft Excel",
  description: "재무분석 보고서",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ko" className="h-full">
      <body className="h-full overflow-hidden">{children}</body>
    </html>
  );
}
