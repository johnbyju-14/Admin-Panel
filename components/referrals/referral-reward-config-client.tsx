"use client"

import { useEffect, useState } from "react"
import {
  getReferralRewardConfig,
  updateReferralRewardConfig,
  type ReferralRewardConfig,
} from "@/lib/referral-api"
import { Coins } from "lucide-react"

export default function ReferralRewardConfigClient() {
  const [config, setConfig] = useState<ReferralRewardConfig | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tokenAmount, setTokenAmount] = useState<string>("")
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const fetchConfig = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await getReferralRewardConfig()
      if (res.success && res.data) {
        setConfig(res.data)
        setTokenAmount(String(res.data.tokenAmount))
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load reward config")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchConfig()
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const amount = parseInt(tokenAmount, 10)
    if (Number.isNaN(amount) || amount < 0) {
      setSaveError("Enter a valid token amount (integer ≥ 0).")
      return
    }
    setSaving(true)
    setSaveError(null)
    try {
      const res = await updateReferralRewardConfig(amount)
      if (res.success && res.data) {
        setConfig(res.data)
        setTokenAmount(String(res.data.tokenAmount))
      }
    } catch (err: unknown) {
      setSaveError(err instanceof Error ? err.message : "Failed to update reward config")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading reward config...</p>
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

  return (
    <div className="space-y-6">
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
          <Coins className="w-5 h-5" />
          Current reward config
        </h2>
        <dl className="grid gap-2 text-sm">
          <div>
            <dt className="text-muted-foreground">Token amount per referral</dt>
            <dd className="font-semibold">{config?.tokenAmount ?? "—"} tokens</dd>
          </div>
          {config?.updatedAt && (
            <div>
              <dt className="text-muted-foreground">Last updated</dt>
              <dd>{new Date(config.updatedAt).toLocaleString()}</dd>
            </div>
          )}
          {config?.updatedBy && (
            <div>
              <dt className="text-muted-foreground">Updated by (user ID)</dt>
              <dd className="font-mono text-xs">{config.updatedBy}</dd>
            </div>
          )}
        </dl>
      </div>

      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-xl font-bold mb-4">Update reward</h2>
        <p className="text-sm text-muted-foreground mb-4">
          Tokens credited to the referrer for each successful referral (integer ≥ 0).
        </p>
        <form onSubmit={handleSubmit} className="flex flex-wrap items-end gap-4">
          <div>
            <label htmlFor="tokenAmount" className="block text-sm font-medium mb-1">
              Token amount
            </label>
            <input
              id="tokenAmount"
              type="number"
              min={0}
              step={1}
              value={tokenAmount}
              onChange={(e) => setTokenAmount(e.target.value)}
              className="w-32 px-3 py-2 border border-border rounded-lg bg-background text-foreground"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {saving ? "Saving..." : "Save"}
          </button>
        </form>
        {saveError && (
          <p className="mt-3 text-sm text-destructive">{saveError}</p>
        )}
      </div>
    </div>
  )
}
