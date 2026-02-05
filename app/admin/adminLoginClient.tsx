"use client"

import { useEffect, useState, useRef } from "react"
import { useSearchParams, useRouter } from "next/navigation"
import { toast } from "sonner"
import { getBackendUrl } from "@/lib/env-config"
import { setAdminAuthenticated, clearAdminStorage } from "@/lib/local-storage"
import { useAuth } from "@/contexts/auth-context"

type TotpStep = "idle" | "loading_status" | "setup" | "login" | "submitting"

export default function AdminLoginClient() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const { login, isAuthenticated, isLoading: authLoading } = useAuth()
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const hasCheckedAuth = useRef(false)

  const [totpStep, setTotpStep] = useState<TotpStep>("idle")
  const [totpState, setTotpState] = useState<string | null>(null)
  const [needsSetup, setNeedsSetup] = useState(false)
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string | null>(null)
  const [otpValue, setOtpValue] = useState("")
  const [totpError, setTotpError] = useState<string | null>(null)

  const BASE_URL = getBackendUrl().replace(/\/$/, "")

  // If already authenticated, redirect to dashboard
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      const redirect = searchParams.get("redirect")
      const safeRedirect =
        redirect && redirect !== "/" && redirect !== "/admin" ? redirect : "/admin-dashboard"
      router.push(safeRedirect)
    }
  }, [isAuthenticated, authLoading, searchParams, router])

  useEffect(() => {
    if (hasCheckedAuth.current) return

    const authStatus = searchParams.get("auth")
    const authMessage = searchParams.get("message")
    const state = searchParams.get("state")

    if (authStatus === "pending_otp" && state) {
      if (typeof window !== "undefined" && window.location.pathname === "/") {
        const redirect = searchParams.get("redirect")
        const params = new URLSearchParams({ auth: "pending_otp", state })
        if (redirect) params.set("redirect", redirect)
        router.replace(`/admin?${params.toString()}`)
        return
      }
      hasCheckedAuth.current = true
      setTotpState(state)
      setTotpStep("loading_status")
      fetchTotpStatus(state)
      return
    }

    if (authStatus === "success") {
      hasCheckedAuth.current = true
      checkAdminSession()
    } else if (authStatus === "failed") {
      hasCheckedAuth.current = true
      setError(authMessage || "Authentication failed. Please try again.")
      setIsLoading(false)
      if (typeof window !== "undefined") {
        const url = new URL(window.location.href)
        url.searchParams.delete("auth")
        url.searchParams.delete("message")
        window.history.replaceState({}, "", url.pathname + url.search)
      }
    } else {
      hasCheckedAuth.current = true
      checkExistingSession()
    }
  }, [])

  const fetchTotpStatus = async (state: string) => {
    try {
      const res = await fetch(`${BASE_URL}/auth/admin/totp/status?state=${encodeURIComponent(state)}`, {
        method: "GET",
        credentials: "include",
      })
      if (!res.ok) {
        setTotpError("Invalid or expired link. Please sign in again.")
        setTotpStep("idle")
        return
      }
      const data = await res.json()
      setNeedsSetup(!!data.needsSetup)
      if (data.needsSetup) {
        const setupRes = await fetch(`${BASE_URL}/auth/admin/totp/setup?state=${encodeURIComponent(state)}`, {
          method: "GET",
          credentials: "include",
        })
        if (!setupRes.ok) {
          setTotpError("Failed to load setup. Please sign in again.")
          setTotpStep("idle")
          return
        }
        const setupData = await setupRes.json()
        setQrCodeDataUrl(setupData.qrCodeDataUrl || null)
      }
      setTotpStep(data.needsSetup ? "setup" : "login")
    } catch {
      setTotpError("Network error. Please try again.")
      setTotpStep("idle")
    }
  }

  const handleTotpSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!totpState || otpValue.length !== 6) {
      setTotpError("Please enter a 6-digit code.")
      return
    }
    setTotpError(null)
    setTotpStep("submitting")
    try {
      const endpoint = needsSetup
        ? `${BASE_URL}/auth/admin/totp/verify-setup`
        : `${BASE_URL}/auth/verify-admin-otp`
      const res = await fetch(endpoint, {
        method: "POST",
        credentials: "include",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ state: totpState, otp: otpValue }),
      })
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        setTotpError(errData.message || "Invalid or expired code. Please try again.")
        setTotpStep(needsSetup ? "setup" : "login")
        return
      }
      toast.success("Login successful!")
      const checkRes = await fetch(`${BASE_URL}/auth/check-auth`, { method: "GET", credentials: "include" })
      if (checkRes.ok) {
        const checkData = await checkRes.json()
        if (checkData.authenticated && checkData.user?.role === "ADMIN") {
          login({
            email: (checkData.user as { email?: string }).email ?? checkData.user.username ?? checkData.user.id ?? "",
            role: checkData.user.role,
          })
          setAdminAuthenticated(true)
        }
      }
      const redirect = searchParams.get("redirect") || "/admin-dashboard"
      router.push(redirect)
    } catch {
      setTotpError("Network error. Please try again.")
      setTotpStep(needsSetup ? "setup" : "login")
    }
  }

  // Check existing session is now handled by AuthContext
  const checkExistingSession = async () => {
    // Auth context already handles this on mount
    // This function is kept for OAuth callback handling only
  }

  const checkAdminSession = async () => {
    try {
      setIsLoading(true)
      
      if (!BASE_URL || BASE_URL === '') {
        setError("Configuration error: Backend URL is not set. Please contact administrator.")
        setIsLoading(false)
        return
      }
      
      const checkAuthUrl = `${BASE_URL}/auth/check-auth`
      
      // Check if admin session exists on backend (cookies are sent automatically)
      const response = await fetch(checkAuthUrl, {
        method: "GET",
        credentials: "include",
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        const data = await response.json()
        
        if (data.authenticated && data.user) {
          // Verify user is admin
          if (data.user.role === "ADMIN") {
            // Update auth context
            login({
              email: data.user.email,
              role: data.user.role
            })
            toast.success("Login successful!")
            setIsLoading(false)
            // Redirect to intended page or dashboard
            const redirect = searchParams.get('redirect') || '/admin-dashboard'
            router.push(redirect)
          } else {
            // Not admin, clear authentication flag
            clearAdminStorage()
            setError("Access denied. Admin privileges required.")
            setIsLoading(false)
          }
        } else {
          // Not authenticated, clear flag
          clearAdminStorage()
          setError("Session not found. Please try again.")
          setIsLoading(false)
        }
      } else {
        // Not authenticated, clear flag
        clearAdminStorage()
        setError(`Failed to verify session (${response.status}). Please try again.`)
        setIsLoading(false)
      }
    } catch (error) {
      // Not authenticated, clear flag
      clearAdminStorage()
      setError(`Failed to verify session: ${error instanceof Error ? error.message : 'Network error'}. Please try again.`)
      setIsLoading(false)
    }
  }

  const handleGoogleSignIn = () => {
    setIsLoading(true)
    setError(null)
    
    // Note: /webapp routes are excluded from /api prefix in backend
    const backendBaseUrl = BASE_URL.replace('/api', '')
    const oauthUrl = `${backendBaseUrl}/webapp/auth?provider=google&type=admin`
    
    // Backend will automatically redirect to admin panel URL after OAuth
    window.location.href = oauthUrl
  }

  if (totpStep === "loading_status") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-card border border-border rounded-xl p-8 shadow-lg text-center max-w-md w-full">
          <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Verifying…</p>
        </div>
      </div>
    )
  }

  if (totpStep === "setup" || totpStep === "login" || totpStep === "submitting") {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="bg-card border border-border rounded-xl p-8 shadow-lg max-w-md w-full">
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold mb-2">
              {needsSetup ? "Set up Google Authenticator" : "Enter verification code"}
            </h2>
            <p className="text-muted-foreground text-sm">
              {needsSetup
                ? "Scan the QR code with your authenticator app, then enter the 6-digit code below."
                : "Enter the 6-digit code from your authenticator app."}
            </p>
          </div>
          {needsSetup && qrCodeDataUrl && (
            <div className="flex justify-center mb-6">
              <img
                src={qrCodeDataUrl}
                alt="TOTP QR code"
                width={200}
                height={200}
                className="rounded-lg border border-border"
              />
            </div>
          )}
          <form onSubmit={handleTotpSubmit} className="space-y-4">
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={6}
              placeholder="000000"
              value={otpValue}
              onChange={(e) => setOtpValue(e.target.value.replace(/\D/g, ""))}
              className="w-full px-4 py-3 text-center text-lg tracking-widest border border-border rounded-lg bg-background"
              autoFocus
              disabled={totpStep === "submitting"}
            />
            {totpError && (
              <p className="text-sm text-destructive text-center">{totpError}</p>
            )}
            <button
              type="submit"
              disabled={otpValue.length !== 6 || totpStep === "submitting"}
              className="w-full py-3 bg-primary text-primary-foreground font-medium rounded-lg hover:bg-primary/90 disabled:opacity-50 disabled:pointer-events-none"
            >
              {totpStep === "submitting" ? "Verifying…" : "Verify"}
            </button>
          </form>
          <button
            type="button"
            onClick={() => {
              setTotpStep("idle")
              setTotpState(null)
              setTotpError(null)
              setOtpValue("")
              setQrCodeDataUrl(null)
              router.push("/admin")
            }}
            className="w-full mt-4 py-2 text-sm text-muted-foreground hover:text-foreground"
          >
            Back to login
          </button>
        </div>
      </div>
    )
  }

  // Show loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-card border border-border rounded-xl p-8 shadow-lg text-center">
            <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Authenticating...</p>
          </div>
        </div>
      </div>
    )
  }

  // Show error state
  if (error) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="w-full max-w-md">
          <div className="bg-card border border-border rounded-xl p-8 shadow-lg">
            <div className="text-center mb-6">
              <div className="text-4xl mb-4">⚠️</div>
              <h2 className="text-2xl font-bold mb-2">Authentication Error</h2>
              <p className="text-muted-foreground mb-6">{error}</p>
              <button
                onClick={() => {
                  setError(null)
                  setIsLoading(false)
                }}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-card border border-border rounded-xl p-8 shadow-lg">
          {/* Logo/Header */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-white">A</span>
            </div>
            <h1 className="text-3xl font-bold mb-2">Admin Login</h1>
            <p className="text-muted-foreground">
              Sign in to access the admin panel
            </p>
          </div>

          {/* Google Sign In Button */}
          <button
            onClick={handleGoogleSignIn}
            className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-background border-2 border-border rounded-lg hover:bg-muted transition-all group"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              />
              <path
                fill="#34A853"
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              />
              <path
                fill="#FBBC05"
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              />
              <path
                fill="#EA4335"
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              />
            </svg>
            <span className="text-sm font-medium">Sign in with Google</span>
          </button>

          {/* Info Section */}
          <div className="mt-6 p-4 bg-muted/50 border border-border rounded-lg">
            <p className="text-xs text-muted-foreground text-center">
              By signing in, you agree to access the admin panel. Only authorized administrators can proceed.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
