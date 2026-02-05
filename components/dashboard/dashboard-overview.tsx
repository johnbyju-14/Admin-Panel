"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { 
  Plus, 
  Users, 
  UserCheck, 
  CheckSquare, 
  ShieldCheck, 
  Bell,
  FileText,
  TrendingUp,
  Ticket
} from "lucide-react"

interface DashboardStats {
  totalUsers: number
  activeToday: number
  totalRewards: number
  pendingApprovals: number
  pendingVerifications: number
}

export default function DashboardOverview() {
  const [stats, setStats] = useState<DashboardStats>({
    totalUsers: 0,
    activeToday: 0,
    totalRewards: 0,
    pendingApprovals: 0,
    pendingVerifications: 0,
  })
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // TODO: Fetch real stats from API
    // For now, using placeholder data
    setTimeout(() => {
      setStats({
        totalUsers: 1234,
        activeToday: 567,
        totalRewards: 45000,
        pendingApprovals: 8,
        pendingVerifications: 12,
      })
      setIsLoading(false)
    }, 500)
  }, [])

  const quickActions = [
    {
      title: "Create Quest",
      description: "Create a new quest for users",
      href: "/create-quest",
      icon: Plus,
      color: "bg-blue-500/10 text-blue-500 border-blue-500/20",
    },
    {
      title: "Create Social Quest",
      description: "Create a social media community quest",
      href: "/create-social-quest",
      icon: Plus,
      color: "bg-purple-500/10 text-purple-500 border-purple-500/20",
    },
    {
      title: "View All Quests",
      description: "Browse and manage all quests",
      href: "/quests",
      icon: FileText,
      color: "bg-green-500/10 text-green-500 border-green-500/20",
    },
    {
      title: "All Users",
      description: "Browse and manage all user accounts",
      href: "/all-users",
      icon: Users,
      color: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
    },
    {
      title: "Manage Partners",
      description: "Approve and manage partner applications",
      href: "/partners",
      icon: UserCheck,
      color: "bg-orange-500/10 text-orange-500 border-orange-500/20",
    },
    {
      title: "Quest Approvals",
      description: "Review and approve pending partner quests",
      href: "/quest-approvals",
      icon: CheckSquare,
      color: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
    },
    {
      title: "Quest Verifications",
      description: "Verify quest completions submitted by users",
      href: "/quest-verifications",
      icon: ShieldCheck,
      color: "bg-red-500/10 text-red-500 border-red-500/20",
    },
    {
      title: "Send Notifications",
      description: "Broadcast messages to users",
      href: "/notifications",
      icon: Bell,
      color: "bg-pink-500/10 text-pink-500 border-pink-500/20",
    },
    {
      title: "Promo Codes",
      description: "Create and manage promotional codes",
      href: "/promos",
      icon: Ticket,
      color: "bg-fuchsia-500/10 text-fuchsia-500 border-fuchsia-500/20",
    },
  ]

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin" />
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-blue-500/10 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-500" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Total Users</h3>
          </div>
          <p className="text-3xl font-bold">{stats.totalUsers.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground mt-2">All registered users</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-green-500/10 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-500" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Active Today</h3>
          </div>
          <p className="text-3xl font-bold">{stats.activeToday.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground mt-2">Users active in last 24h</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-yellow-500/10 flex items-center justify-center">
              <span className="text-xl">💰</span>
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Total Rewards</h3>
          </div>
          <p className="text-3xl font-bold">{stats.totalRewards.toLocaleString()}</p>
          <p className="text-xs text-muted-foreground mt-2">All time rewards distributed</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-orange-500/10 flex items-center justify-center">
              <CheckSquare className="w-5 h-5 text-orange-500" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Pending Approvals</h3>
          </div>
          <p className="text-3xl font-bold">{stats.pendingApprovals}</p>
          <p className="text-xs text-muted-foreground mt-2">Partner quests awaiting review</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5 text-red-500" />
            </div>
            <h3 className="text-sm font-medium text-muted-foreground">Pending Verifications</h3>
          </div>
          <p className="text-3xl font-bold">{stats.pendingVerifications}</p>
          <p className="text-xs text-muted-foreground mt-2">Quest completions to verify</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-bold mb-6">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.href}
                href={action.href}
                className="p-4 border border-border rounded-lg hover:bg-muted/50 transition group"
              >
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center border ${action.color}`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold mb-1 group-hover:text-primary transition">
                      {action.title}
                    </h3>
                    <p className="text-sm text-muted-foreground line-clamp-2">
                      {action.description}
                    </p>
                  </div>
                </div>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Recent Activity Placeholder */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
        <div className="space-y-3">
          <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
            <div className="w-2 h-2 rounded-full bg-green-500" />
            <div className="flex-1">
              <p className="text-sm font-medium">New user registered</p>
              <p className="text-xs text-muted-foreground">2 minutes ago</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
            <div className="w-2 h-2 rounded-full bg-blue-500" />
            <div className="flex-1">
              <p className="text-sm font-medium">Quest completed by user</p>
              <p className="text-xs text-muted-foreground">15 minutes ago</p>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
            <div className="w-2 h-2 rounded-full bg-orange-500" />
            <div className="flex-1">
              <p className="text-sm font-medium">New partner quest submitted</p>
              <p className="text-xs text-muted-foreground">1 hour ago</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
