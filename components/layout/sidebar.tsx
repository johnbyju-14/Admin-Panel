"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BarChart3, Menu, Home, Bell, Zap, Users, Settings, HelpCircle, UserCheck, CheckSquare, ShieldCheck, Gamepad2, Trophy, FileText, Ticket, UserPlus } from "lucide-react"

export default function Sidebar() {
  const pathname = usePathname()
  
  return (
    <div className="w-20 bg-card border-r border-border flex flex-col items-center py-6 gap-8">
      {/* Logo */}
      <Link href="/" className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-lg flex items-center justify-center">
        <BarChart3 size={24} className="text-white" />
      </Link>

      {/* Navigation Icons */}
      <nav className="flex flex-col gap-4 flex-1">
        <Link 
          href="/"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Analytics"
        >
          <Home size={20} />
        </Link>
        <Link 
          href="/admin-dashboard"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/admin-dashboard" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Dashboard"
        >
          <Menu size={20} />
        </Link>
        <Link 
          href="/quests"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/quests" || pathname.startsWith("/edit-quest") ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Quests"
        >
          <FileText size={20} />
        </Link>
        <Link 
          href="/all-users"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/all-users" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Users"
        >
          <Users size={20} />
        </Link>
        <Link 
          href="/partners"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/partners" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Partners"
        >
          <UserCheck size={20} />
        </Link>
        <Link 
          href="/quest-approvals"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/quest-approvals" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Quest Approvals"
        >
          <CheckSquare size={20} />
        </Link>
        <Link 
          href="/quest-verifications"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/quest-verifications" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Quest Verifications"
        >
          <ShieldCheck size={20} />
        </Link>
        <Link 
          href="/notifications"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/notifications" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Notifications"
        >
          <Bell size={20} />
        </Link>
        <Link 
          href="/games"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/games" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Games"
        >
          <Gamepad2 size={20} />
        </Link>
        <Link 
          href="/quest-levels"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/quest-levels" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Quest Levels"
        >
          <Trophy size={20} />
        </Link>
        <Link 
          href="/promos"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/promos" || pathname.startsWith("/promos/") ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Promo Codes"
        >
          <Ticket size={20} />
        </Link>
        <Link 
          href="/referrals"
          className={`p-3 hover:bg-muted rounded-lg transition ${
            pathname === "/referrals" || pathname.startsWith("/referrals") ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground"
          }`}
          aria-label="Referrals"
        >
          <UserPlus size={20} />
        </Link>
      </nav>

      {/* Bottom Icons */}
      <div className="flex flex-col gap-4">
        <button 
          type="button"
          className="p-3 hover:bg-muted rounded-lg transition text-muted-foreground hover:text-foreground"
          aria-label="Settings"
        >
          <Settings size={20} />
        </button>
        <button 
          type="button"
          className="p-3 hover:bg-muted rounded-lg transition text-muted-foreground hover:text-foreground"
          aria-label="Help"
        >
          <HelpCircle size={20} />
        </button>
      </div>
    </div>
  )
}