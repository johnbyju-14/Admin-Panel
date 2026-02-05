/**
 * Admin Authentication Utilities
 * Handles admin session management using httpOnly cookies (cookie-based auth)
 * Tokens are stored in httpOnly cookies by backend - NOT in localStorage for security
 * Cookies are set by backend during OAuth flow and automatically sent with requests
 */

import { getBackendUrl } from './env-config'
import { clearAdminStorage } from './local-storage'

export interface AdminSession {
  authenticated: boolean
  email?: string
}

/**
 * Check if admin is authenticated by verifying session with backend
 * Uses cookies automatically (httpOnly cookies set by backend)
 */
export async function checkAdminSession(): Promise<AdminSession | null> {
  if (typeof window === "undefined") return null

  try {
    const BASE_URL = getBackendUrl()
    const response = await fetch(`${BASE_URL}/auth/check-auth`, {
      method: "GET",
      credentials: "include",
    })

    if (response.ok) {
      const data = await response.json()
      if (data.authenticated && data.user && data.user.role === "ADMIN") {
        // User data is stored in React Context only (not localStorage)
        return {
          authenticated: true,
          email: data.user.email,
        }
      }
    }
    
    // If authentication fails, clear stored tokens
    clearAdminStorage()
    return null
  } catch (error) {
    clearAdminStorage()
    return null
  }
}

/**
 * Check if admin is authenticated (synchronous check - uses cached session)
 * For real-time check, use checkAdminSession()
 */
export function isAdminAuthenticated(): boolean {
  // Since we use httpOnly cookies, we can't directly check them
  // This is a placeholder - actual check happens via API call
  return false // Will be checked via checkAdminSession() in components
}

/**
 * Verify admin session with backend (server-side)
 * Uses cookies automatically (httpOnly cookies set by backend)
 * Works in both client and server contexts
 */
export async function verifyAdminSession(cookieHeader?: string): Promise<{
  valid: boolean
  email?: string
  error?: string
}> {
  try {
    const BASE_URL = getBackendUrl()
    
    // For server-side, use the provided cookie header
    // For client-side, cookies are sent automatically
    const headers: HeadersInit = {}
    if (cookieHeader) {
      headers['Cookie'] = cookieHeader
    }
    
    const response = await fetch(`${BASE_URL}/auth/check-auth`, {
      method: "GET",
      headers,
      credentials: "include",
    })

    if (response.ok) {
      const data = await response.json()
      if (data.authenticated && data.user && data.user.role === "ADMIN") {
        return { valid: true, email: data.user.email }
    }
    }
    
    return { valid: false, error: "Not authenticated" }
  } catch (error) {
    console.error("Error verifying admin session:", error)
    return { valid: false, error: "Failed to verify session" }
  }
}

/**
 * Logout admin and redirect to login
 * Clears cookies via backend logout endpoint
 */
export async function logoutAdmin(): Promise<void> {
  try {
    const BASE_URL = getBackendUrl()
    await fetch(`${BASE_URL}/auth/logout`, {
      method: "POST",
      credentials: "include", // Important: include cookies
    })
  } catch (error) {
    console.error("Error logging out:", error)
  } finally {
    // Clear localStorage flag
    clearAdminStorage()
    window.location.href = "/"
  }
}

