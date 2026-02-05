"use client"

import { Menu, Search, Bell, Sun, Moon, Settings, LogOut } from "lucide-react"
import { useTheme } from "next-themes"
import { useEffect, useState } from "react"
import { useAuth } from "@/contexts/auth-context"
import { logoutAdmin } from "@/lib/admin-auth"

export default function TopHeader() {
  const { theme, setTheme } = useTheme()
  const { user, logout } = useAuth()
  const [mounted, setMounted] = useState(false)

  // Avoid hydration mismatch by only rendering theme toggle after mount
  useEffect(() => {
    setMounted(true)
  }, [])

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }

  const handleLogout = async () => {
    await logoutAdmin()
    logout()
  }

  return (
    <div className="h-16 border-b border-border flex items-center justify-between px-8 bg-card">
      {/* Left side - Menu and Search */}
      <div className="flex items-center gap-4">
        <button className="p-2 hover:bg-muted rounded-lg transition text-muted-foreground hover:text-foreground">
          <Menu size={20} />
        </button>
        <button className="p-2 hover:bg-muted rounded-lg transition text-muted-foreground hover:text-foreground">
          <Search size={20} />
        </button>
      </div>

      {/* Right side - Icons and Profile */}
      <div className="flex items-center gap-4">
        {/* Theme Toggle Button */}
        {mounted && (
          <button 
            onClick={toggleTheme}
            className="p-2 hover:bg-muted rounded-lg transition text-muted-foreground hover:text-foreground"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        )}
        <button className="p-2 hover:bg-muted rounded-lg transition text-muted-foreground hover:text-foreground relative">
          <Bell size={20} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
        </button>
        <button className="p-2 hover:bg-muted rounded-lg transition text-muted-foreground hover:text-foreground">
          <Settings size={20} />
        </button>
        <button 
          onClick={handleLogout}
          className="p-2 hover:bg-muted rounded-lg transition text-muted-foreground hover:text-foreground"
          title="Logout"
        >
          <LogOut size={20} />
        </button>
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-300 to-orange-400 flex items-center justify-center text-sm font-bold text-gray-800" title={user?.email || 'Admin'}>
          {user?.email?.[0]?.toUpperCase() || 'A'}
        </div>
      </div>
    </div>
  )
}

