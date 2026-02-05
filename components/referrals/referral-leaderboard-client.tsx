"use client"

import { useEffect, useState } from "react"
import { Fragment } from "react"
import {
  getReferralLeaderboard,
  getRefereesByReferrerId,
  type ReferralLeaderboardItem,
  type ReferralLeaderboardMeta,
  type RefereeItem,
} from "@/lib/referral-api"
import { Users } from "lucide-react"

const DEFAULT_LIMIT = 20

export default function ReferralLeaderboardClient() {
  const [data, setData] = useState<ReferralLeaderboardItem[]>([])
  const [meta, setMeta] = useState<ReferralLeaderboardMeta | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [limit] = useState(DEFAULT_LIMIT)
  const [refereesUserId, setRefereesUserId] = useState<string | null>(null)
  const [referees, setReferees] = useState<RefereeItem[]>([])
  const [refereesLoading, setRefereesLoading] = useState(false)

  const fetchLeaderboard = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await getReferralLeaderboard(page, limit)
      if (response.success && response.data) {
        setData(response.data)
        setMeta(response.meta ?? null)
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Failed to load referral leaderboard"
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchLeaderboard()
  }, [page, limit])

  const handleViewReferees = async (userId: string) => {
    if (refereesUserId === userId) {
      setRefereesUserId(null)
      setReferees([])
      return
    }
    setRefereesUserId(userId)
    setRefereesLoading(true)
    setReferees([])
    try {
      const response = await getRefereesByReferrerId(userId)
      if (response.success && response.data) {
        setReferees(Array.isArray(response.data) ? response.data : [])
      }
    } catch (err: unknown) {
      console.error("Failed to load referees:", err)
      setReferees([])
    } finally {
      setRefereesLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading referral leaderboard...</p>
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
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-muted">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Rank</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Username</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Referrals</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Token Balance</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Date of Join</th>
                <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {data.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted-foreground">
                    No referral leaderboard data yet.
                  </td>
                </tr>
              ) : (
                data.map((row, index) => {
                  const rank = (page - 1) * limit + index + 1
                  const isRefereesOpen = refereesUserId === row.userId
                  return (
                    <Fragment key={row.id}>
                      <tr className="hover:bg-muted/50 transition">
                        <td className="px-6 py-4 whitespace-nowrap font-medium">{rank}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{row.username || row.userId}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{row.count}</td>
                        <td className="px-6 py-4 whitespace-nowrap">{row.tokenBalance}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-muted-foreground">
                          {row.dateOfJoin ? new Date(row.dateOfJoin).toLocaleDateString() : "-"}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => handleViewReferees(row.userId)}
                            className="flex items-center gap-2 px-3 py-2 border border-border rounded-lg hover:bg-muted transition text-sm"
                          >
                            <Users className="w-4 h-4" />
                            {isRefereesOpen ? "Hide" : "View"} referees
                          </button>
                        </td>
                      </tr>
                      {isRefereesOpen ? (
                        <tr key={`${row.id}-referees`}>
                          <td colSpan={6} className="px-6 py-4 bg-muted/30 border-b border-border">
                            <div className="flex items-center gap-2 mb-2">
                              <Users className="w-4 h-4 text-muted-foreground" />
                              <span className="font-semibold text-sm">Referees</span>
                            </div>
                            {refereesLoading ? (
                              <p className="text-sm text-muted-foreground">Loading referees...</p>
                            ) : referees.length === 0 ? (
                              <p className="text-sm text-muted-foreground">No referees</p>
                            ) : (
                              <ul className="space-y-1 max-h-48 overflow-auto">
                                {referees.map((r, i) => (
                                  <li
                                    key={r.id ?? r.userId ?? i}
                                    className="flex items-center justify-between p-2 bg-card rounded border border-border text-sm"
                                  >
                                    <span className="font-medium">{r.username ?? r.userId ?? "—"}</span>
                                    {r.dateOfJoin && (
                                      <span className="text-muted-foreground text-xs">
                                        {new Date(r.dateOfJoin).toLocaleDateString()}
                                      </span>
                                    )}
                                  </li>
                                ))}
                              </ul>
                            )}
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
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
