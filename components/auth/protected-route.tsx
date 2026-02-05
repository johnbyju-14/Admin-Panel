"use client"

import { useEffect } from "react"
import { useRouter, usePathname } from "next/navigation"
import { useAuth } from "@/contexts/auth-context"

interface ProtectedRouteProps {
  children: React.ReactNode
}

export default function ProtectedRoute({ children }: ProtectedRouteProps) {
  const { isAuthenticated, isLoading } = useAuth()
  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    // Skip redirect for public routes
    if (pathname === "/" || pathname === "/admin") {
      return
    }

    // If not loading and not authenticated, redirect to login
    if (!isLoading && !isAuthenticated) {
      const loginUrl = `/?redirect=${encodeURIComponent(pathname)}`
      router.push(loginUrl)
    }
  }, [isAuthenticated, isLoading, pathname, router])

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex h-screen bg-background text-foreground items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // For public routes (login pages), always show
  if (pathname === "/" || pathname === "/admin") {
    return <>{children}</>
  }

  // For protected routes, only show if authenticated
  if (isAuthenticated) {
    return <>{children}</>
  }

  // Not authenticated and not on public route - will redirect in useEffect
  return null
}
