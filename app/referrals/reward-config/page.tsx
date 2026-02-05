"use client"

import Link from "next/link"
import AdminLayout from "@/components/layout/admin-layout"
import ReferralRewardConfigClient from "@/components/referrals/referral-reward-config-client"
import { ArrowLeft, Coins } from "lucide-react"

export default function ReferralRewardConfigPage() {
  return (
    <AdminLayout>
      <div className="p-6">
        <div className="max-w-2xl mx-auto space-y-6">
          <div>
            <Link
              href="/referrals"
              className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Referrals
            </Link>
            <div className="flex items-center gap-3 mb-2">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                <Coins className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-3xl font-bold">Referral Reward Config</h1>
                <p className="text-muted-foreground">
                  Set how many tokens referrers get per successful referral
                </p>
              </div>
            </div>
          </div>
          <ReferralRewardConfigClient />
        </div>
      </div>
    </AdminLayout>
  )
}
