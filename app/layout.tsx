import type React from "react"
import type { Metadata } from "next"
import { GeistSans } from "geist/font/sans"
import { GeistMono } from "geist/font/mono"
import { Analytics } from "@vercel/analytics/next"
import { Suspense } from "react"
import { ResumeProvider } from "@/lib/resume-context"
import "./globals.css"

export const metadata: Metadata = {
  title: "ResumeAI - AI-Powered Resume Analyzer",
  description:
    "Upload your resume and get AI-powered insights to match your dream job. Analyze skills, get recommendations, and boost your career prospects.",
  generator: "v0.app",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en">
      <head>
         <link rel="icon" href="/RAicon.png" />
      </head>
      <body className={`font-sans ${GeistSans.variable} ${GeistMono.variable}`}>
        <ResumeProvider>
          <Suspense fallback={null}>{children}</Suspense>
        </ResumeProvider>
        <Analytics />
      </body>
    </html>
  )
}
