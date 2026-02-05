"use client"

import { useEffect, useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { checkAdminSession, verifyAdminSession, logoutAdmin } from "@/lib/admin-auth"
import { toast } from "sonner"

interface AdminAuthGuardProps {
  children: React.ReactNode
}

export default function AdminAuthGuard({ children }: AdminAuthGuardProps) {
  const router = useRouter()
  const pathname = usePathname()
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  useEffect(() => {
    // Skip auth check for login pages
    if (pathname === "/" || pathname === "/admin") {
      setIsLoading(false)
      return
    }

    const checkAuthentication = async () => {
      // Verify session with backend (uses cookies automatically)
      const verification = await verifyAdminSession()

      if (!verification.valid) {
        toast.error("Please login to access this page")
        router.push("/")
        return
      }

      setIsAuthenticated(true)
      setIsLoading(false)
    }

    checkAuthentication()
  }, [pathname, router])

  // Show loading state
  if (isLoading) {
    return (
      <div className="flex h-screen bg-background text-foreground items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying authentication...</p>
        </div>
      </div>
    )
  }

  // Don't show layout for login pages
  if (pathname === "/" || pathname === "/admin") {
    return <>{children}</>
  }

  // Show protected content only if authenticated
  if (isAuthenticated) {
    return <>{children}</>
  }

  return null
}

