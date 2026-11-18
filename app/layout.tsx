import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Veyora - Sistem Manajemen Pembelajaran Terpadu",
    template: "%s | Veyora",
  },
  description: "Platform Learning Management System (LMS) modern untuk sekolah.",
  icons: { icon: "/logo.png", apple: "/logo.png" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col font-sans bg-app-bg text-text-primary">
        {children}
      </body>
    </html>
  );
}
