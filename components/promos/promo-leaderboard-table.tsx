"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { getPromoLeaderboard, type PromoLeaderboardEntry, type PromoLeaderboardMeta } from "@/lib/promo-leaderboard-api"
import { ArrowLeft } from "lucide-react"

const DEFAULT_LIMIT = 20

export default function PromoLeaderboardTable() {
  const [data, setData] = useState<PromoLeaderboardEntry[]>([])
  const [meta, setMeta] = useState<PromoLeaderboardMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [limit] = useState(DEFAULT_LIMIT)

  const fetchLeaderboard = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await getPromoLeaderboard(page, limit)
      if (response.success && response.data) {
        setData(response.data)
        setMeta(response.meta ?? null)
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load promo leaderboard"
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
  }, [page, limit])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading promo leaderboard...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <p className="text-destructive font-medium mb-2">Error</p>
        <p className="text-sm text-muted-foreground">{error}</p>
      </div>
    )
  }

  const totalPages = meta?.totalPages ?? 1
  const hasNextPage = meta?.hasNextPage ?? page < totalPages
  const hasPreviousPage = meta?.hasPreviousPage ?? page > 1
  const total = meta?.total ?? 0

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <Link
          href="/promos"
          className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Promos
        </Link>
      </div>

      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Rank</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">User</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Total Promocodes</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Claimed</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Unclaimed</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Balance (Tokens)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    No leaderboard data yet.
                  </td>
                </tr>
              ) : (
                data.map((row, index) => {
                  const rank = (page - 1) * limit + index + 1
                  return (
                    <tr key={row.userId} className="hover:bg-muted/50 transition">
                      <td className="px-6 py-4 whitespace-nowrap font-medium">{rank}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{row.userName || row.userId}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{row.totalPromocodes}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{row.claimed}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{row.unclaimed}</td>
                      <td className="px-6 py-4 whitespace-nowrap">{row.balanceToken}</td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-card border border-border rounded-lg p-4">
          <div className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
            {total > 0 && ` (${total} total)`}
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={!hasPreviousPage}
              className="px-3 py-2 border border-border rounded-lg hover:bg-muted transition disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
            >
              Previous
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={!hasNextPage}
              className="px-3 py-2 border border-border rounded-lg hover:bg-muted transition disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
