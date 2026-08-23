import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Toaster } from "sonner";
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
  title: "ResumeAI - AI-Powered Resume Tailoring",
  description:
    "Tailor your resume to any job with AI. ATS-friendly, keyword-optimized, and ready to download in minutes.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Toaster
          position="top-right"
          duration={4000}
          theme="light"
          toastOptions={{
            className:
              "!bg-white !border !border-gray-200 !text-gray-800 !rounded-lg !shadow-lg",
          }}
        />
      </body>
    </html>
  );
}
