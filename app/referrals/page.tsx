"use client"

import Link from "next/link"
import AdminLayout from "@/components/layout/admin-layout"
import ReferralLeaderboardClient from "@/components/referrals/referral-leaderboard-client"
import { UserPlus, Coins } from "lucide-react"

export default function ReferralsPage() {
  return (
    <AdminLayout>
      <div className="p-6">
        <div className="max-w-6xl mx-auto space-y-6">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                <UserPlus className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Referral Leaderboard</h1>
                <p className="text-muted-foreground">
                  Users ranked by referrals; view referees per referrer
                </p>
              </div>
            </div>
            <Link
              href="/referrals/reward-config"
              className="flex items-center gap-2 px-4 py-2 bg-muted hover:bg-muted/80 rounded-lg transition text-sm font-medium"
            >
              <Coins className="w-4 h-4" />
              Reward Config
            </Link>
          </div>
          <ReferralLeaderboardClient />
        </div>
      </div>
    </AdminLayout>
  )
}
