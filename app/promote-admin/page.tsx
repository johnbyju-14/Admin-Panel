"use client"

import { useState } from "react"
import AdminLayout from "@/components/layout/admin-layout"
import { promoteToAdmin } from "@/lib/users-api"
import { toast } from "sonner"
import Swal from "sweetalert2"

export default function PromoteAdminPage() {
  const [userId, setUserId] = useState("")
  const [reason, setReason] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validate fields
    if (!userId.trim()) {
      toast.error("User ID is required")
      return
    }

    if (!reason.trim()) {
      toast.error("Reason is required")
      return
    }

    // Show confirmation dialog
    const result = await Swal.fire({
      title: "Are you sure?",
      text: `Do you want to promote user ${userId} to admin?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#d33",
      confirmButtonText: "Yes, promote to admin",
      cancelButtonText: "Cancel",
    })

    if (!result.isConfirmed) {
      return
    }

    try {
      setIsLoading(true)
      await promoteToAdmin(userId.trim(), reason.trim())
      
      toast.success("User promoted to admin successfully!")
      
      // Reset form
      setUserId("")
      setReason("")
      
      // Show success alert
      await Swal.fire({
        title: "Success!",
        text: "User has been promoted to admin successfully.",
        icon: "success",
        confirmButtonColor: "#3085d6",
      })
    } catch (error: any) {
      console.error("Error promoting user to admin:", error)
      toast.error(error.message || "Failed to promote user to admin")
      
      // Show error alert
      await Swal.fire({
        title: "Error!",
        text: error.message || "Failed to promote user to admin",
        icon: "error",
        confirmButtonColor: "#3085d6",
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="max-w-2xl mx-auto">
          <div className="mb-6">
            <h1 className="text-3xl font-bold mb-2">Promote to Admin</h1>
            <p className="text-muted-foreground">
              Promote a user to admin role. Both fields are required.
            </p>
          </div>

          <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <label
                  htmlFor="userId"
                  className="text-sm font-medium text-foreground"
                >
                  User ID <span className="text-red-500">*</span>
                </label>
                <input
                  id="userId"
                  type="text"
                  value={userId}
                  onChange={(e) => setUserId(e.target.value)}
                  placeholder="69************rhgr45d"
                  required
                  className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isLoading}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="reason"
                  className="text-sm font-medium text-foreground"
                >
                  Reason <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Enter the reason for promoting the user to admin"
                  required
                  rows={4}
                  className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={isLoading}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || !userId.trim() || !reason.trim()}
                className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? "Promoting..." : "Promote to Admin"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
