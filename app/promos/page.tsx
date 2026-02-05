"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import Link from "next/link"
import AdminLayout from "@/components/layout/admin-layout"
import PromoCodeForm from "@/components/promos/promo-code-form"
import PromoCodesList from "@/components/promos/promo-codes-list"
import { ArrowLeft, Ticket, Trophy } from "lucide-react"

export default function PromosPage() {
  const router = useRouter()
  const [listRefreshTrigger, setListRefreshTrigger] = useState(0)

  const handlePromoCreated = () => {
    // Refresh the promo list
    setListRefreshTrigger(t => t + 1)
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <button
                onClick={() => router.back()}
                className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <Link
                href="/promos/leaderboard"
                className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-muted/80 rounded-lg transition text-sm font-medium"
              >
                <Trophy className="w-4 h-4" />
                Promo Leaderboard
              </Link>
            </div>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Ticket className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Promo Codes</h1>
                <p className="text-muted-foreground">
                  Create and manage promotional codes for users
                </p>
              </div>
            </div>
          </div>

          {/* Create Promo Form */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-6">Create New Promo Code</h2>
            <PromoCodeForm onSuccess={handlePromoCreated} />
          </div>

          {/* Existing Promos List */}
          <div className="bg-card border border-border rounded-xl p-6">
            <h2 className="text-xl font-bold mb-6">Existing Promo Codes</h2>
            <PromoCodesList refreshToken={listRefreshTrigger} />
          </div>

          {/* Important Notes */}
          <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground mb-2">📋 Promo Code Guidelines</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>UNIQUE:</strong> Can only be claimed once globally by the first user (admin only)
              </li>
              <li>
                <strong>COMMON:</strong> Can be claimed by multiple users, but only once per user
              </li>
              <li>
                <strong>EARLY_USER:</strong> Special codes for beta testers and early adopters (admin only)
              </li>
              <li>
                <strong>Admin promos:</strong> Tokens are allocated from the platform (no user balance required)
              </li>
              <li>
                <strong>User promos:</strong> User's tokens are locked until the promo expires or is fully claimed
              </li>
              <li>
                <strong>Expiration:</strong> Promo codes automatically become invalid after the expiration date
              </li>
              <li>
                <strong>Deactivation:</strong> You can manually deactivate a promo to prevent further claims
              </li>
            </ul>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
