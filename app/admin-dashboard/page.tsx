import { Suspense } from "react"
import AdminDashboardClient from "./AdminDashboardClient"

export default function AdminDashboardPage() {
  return (
    <Suspense fallback={<div className="p-8">Loading dashboard...</div>}>
      <AdminDashboardClient />
    </Suspense>
  )
}
