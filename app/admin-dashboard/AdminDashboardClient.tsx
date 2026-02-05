"use client"

import AdminLayout from "@/components/layout/admin-layout"
import DashboardOverview from "@/components/dashboard/dashboard-overview"
import { useAuth } from "@/contexts/auth-context"

export default function AdminDashboardClient() {
  const { user } = useAuth()

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Welcome Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {user?.email || 'Admin'}! Manage your platform from here.
            </p>
          </div>

          {/* Dashboard Overview */}
          <DashboardOverview />
        </div>
      </div>
    </AdminLayout>
  )
}
