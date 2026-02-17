import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Smart Bookmarks",
  description:
    "Private, real-time bookmark manager built with Next.js and Supabase.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-gray-50 text-gray-800`}
      >
        <main className="min-h-screen flex flex-col justify-start items-center p-4 sm:p-8 md:p-12 lg:p-16">
          <div className="w-full max-w-3xl bg-gray-900/5 backdrop-blur-md shadow-lg rounded-2xl border border-gray-200/20 p-6 sm:p-10 md:p-12">
            {children}
          </div>
        </main>
      </body>
    </html>
  );
}
