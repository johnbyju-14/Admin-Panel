import { Suspense } from "react"
import AdminLoginClient from "./adminLoginClient"

export default function AdminPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading admin...</div>}>
      <AdminLoginClient />
    </Suspense>
  )
}
