"use client"

import { Button } from "@/components/ui/button"
import { Target } from "lucide-react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { useResumeContext } from "@/lib/resume-context"

interface NavigationProps {
  variant?: "default" | "minimal"
}

export function Navigation({ variant = "default" }: NavigationProps) {
  const pathname = usePathname()
  const { clearAnalysisData } = useResumeContext()

  const handleAnalyzeAnother = () => {
    clearAnalysisData()
  }

  return (
    <nav className="sticky top-0 z-50 bg-background/80 backdrop-blur-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <img src="/RAicon.png" alt="ResumeAI" className="h-10 w-10" />
            <span className="font-bold text-xl text-foreground">ResumeAI</span>
          </Link>

          {variant === "default" && (
            <div className="hidden md:flex items-center gap-6">
              <a href="/#features" className="text-muted-foreground hover:text-foreground transition-colors">
                Features
              </a>
              <a href="/#how-it-works" className="text-muted-foreground hover:text-foreground transition-colors">
                How it Works
              </a>
              <a href="/#testimonials" className="text-muted-foreground hover:text-foreground transition-colors">
                Reviews
              </a>
              <Link href="/analyze">
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">Get Started</Button>
              </Link>
            </div>
          )}

          {variant === "minimal" && (
            <div className="flex items-center gap-4">
              {pathname === "/results" && (
                <Link href="/analyze" onClick={handleAnalyzeAnother}>
                  <Button variant="ghost" className="flex items-center gap-2">
                    Analyze Another
                  </Button>
                </Link>
              )}
              <Link href="/">
                <Button variant="ghost">{pathname === "/analyze" ? "Back to Home" : "Home"}</Button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  )
}
