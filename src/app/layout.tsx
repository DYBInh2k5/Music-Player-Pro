import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Music Player Pro — Stream & Studio",
  description:
    "Nền tảng nghe nhạc chuyên nghiệp với Web Audio Equalizer, Visualizer 60fps, Synced Lyrics và quản lý thư viện thông minh.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className="dark">
      <body className="bg-zinc-950 text-zinc-50 antialiased">{children}</body>
    </html>
  );
}
