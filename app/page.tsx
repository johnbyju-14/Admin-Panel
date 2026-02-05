import { Suspense } from "react"
import AdminLoginClient from "./admin/adminLoginClient"

export default function HomePage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <AdminLoginClient />
    </Suspense>
  )
}
