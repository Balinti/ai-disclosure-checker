import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { ToastProvider } from "@/components/Toast";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "AI Disclosure Checker — Platform-Ready Disclosures for AI Content",
  description: "Generate platform-compliant AI content disclosures for YouTube, TikTok, Instagram, and X. Paste your AI usage details, get ready-to-publish caption text and compliance checklists.",
  keywords: ["AI disclosure", "AI content label", "TikTok AI label", "YouTube synthetic content", "creator compliance"],
  openGraph: {
    title: "AI Disclosure Checker",
    description: "Generate platform-compliant AI content disclosures instantly",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-950 text-gray-100 min-h-screen`}>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
