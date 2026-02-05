"use client"

import { createContext, useContext, useState, useEffect, ReactNode } from "react"
import { verifyAdminSession } from "@/lib/admin-auth"
import { setAdminAuthenticated, clearAdminStorage } from "@/lib/local-storage"

interface User {
  email: string
  role: string
}

interface AuthContextType {
  user: User | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (user: User) => void
  logout: () => void
  refreshAuth: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [isAuthenticated, setIsAuthenticated] = useState(false)

  // Check auth once on mount
  useEffect(() => {
    checkAuth()
  }, [])

  const checkAuth = async () => {
    try {
      setIsLoading(true)

      // Verify with backend
      const result = await verifyAdminSession()
      
      if (result.valid && result.email) {
        const userData: User = {
          email: result.email,
          role: "ADMIN"
        }
        setUser(userData)
        setIsAuthenticated(true)
        setAdminAuthenticated(true)
      } else {
        // Session invalid
        setUser(null)
        setIsAuthenticated(false)
        clearAdminStorage()
      }
    } catch (error) {
      console.error("Auth check failed:", error)
      setUser(null)
      setIsAuthenticated(false)
      // Don't clear localStorage on transient/network errors.
      // Auth is cookie-based; we re-check again on next load/refresh.
    } finally {
      setIsLoading(false)
    }
  }

  const login = (userData: User) => {
    setUser(userData)
    setIsAuthenticated(true)
    setAdminAuthenticated(true)
  }

  const logout = () => {
    setUser(null)
    setIsAuthenticated(false)
    clearAdminStorage()
    window.location.href = "/"
  }

  const refreshAuth = async () => {
    await checkAuth()
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated,
        login,
        logout,
        refreshAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

// Custom hook to use auth context
export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
