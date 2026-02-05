"use client"

import AdminLayout from "@/components/layout/admin-layout"
import PromoLeaderboardTable from "@/components/promos/promo-leaderboard-table"
import { Trophy } from "lucide-react"

export default function PromoLeaderboardPage() {
  return (
    <AdminLayout>
      <div className="p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
              <Trophy className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold">Promo Creation Leaderboard</h1>
              <p className="text-muted-foreground">
                Users ranked by promo codes created
              </p>
            </div>
          </div>
          <PromoLeaderboardTable />
        </div>
      </div>
    </AdminLayout>
  )
}
