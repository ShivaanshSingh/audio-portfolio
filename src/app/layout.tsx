import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Shivaansh Singh — Audio Producer & Scoring Studio",
  description:
    "Audio production portfolio of Shivaansh Singh — featuring original releases, freelance mixing & mastering, cinematic scores, and hip hop instrumentals.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${jetbrainsMono.variable} dark h-full antialiased`}
    >
      <body
        suppressHydrationWarning
        className="min-h-full flex flex-col bg-[#0B0910] text-[#F5F3FF] selection:bg-[#9D7BFF]/30 selection:text-[#F5F3FF]"
      >
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
