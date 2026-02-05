"use client"

import { useEffect, useState } from "react"
import { getAllPromos, getPromoClaims, deactivatePromo, reactivatePromo, Promo, PromoClaim } from "@/lib/promo-api"
import { toast } from "sonner"
import { Copy, Check, Eye, Ban, RefreshCw, Users } from "lucide-react"

interface PromoCodesListProps {
  refreshToken?: number
}

export default function PromoCodesList({ refreshToken = 0 }: PromoCodesListProps) {
  const [promos, setPromos] = useState<Promo[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedPromo, setSelectedPromo] = useState<string | null>(null)
  const [claims, setClaims] = useState<PromoClaim[]>([])
  const [loadingClaims, setLoadingClaims] = useState(false)
  const [copiedCode, setCopiedCode] = useState<string | null>(null)

  useEffect(() => {
    loadPromos()
  }, [refreshToken])

  const loadPromos = async () => {
    setIsLoading(true)
    try {
      // Note: This endpoint might not exist yet in backend
      // Will show a friendly message if it fails
      const response = await getAllPromos()
      if (response.success && response.data) {
        setPromos(response.data)
      }
    } catch (error: any) {
      console.error('Failed to load promos:', error)
      // Don't show error toast on initial load - might just not be implemented yet
      if (refreshToken > 0) {
        toast.error('Failed to load promo codes')
      }
    } finally {
      setIsLoading(false)
    }
  }

  const loadClaims = async (promoId: string) => {
    setLoadingClaims(true)
    try {
      const response = await getPromoClaims(promoId)
      if (response.success && response.data) {
        setClaims(response.data)
      }
    } catch (error: any) {
      console.error('Failed to load claims:', error)
      toast.error('Failed to load claim history')
    } finally {
      setLoadingClaims(false)
    }
  }

  const handleViewClaims = (promoId: string) => {
    if (selectedPromo === promoId) {
      setSelectedPromo(null)
      setClaims([])
    } else {
      setSelectedPromo(promoId)
      loadClaims(promoId)
    }
  }

  const handleToggleActive = async (promo: Promo) => {
    try {
      if (promo.isActive) {
        await deactivatePromo(promo.id)
        toast.success('Promo code deactivated')
      } else {
        await reactivatePromo(promo.id)
        toast.success('Promo code reactivated')
      }
      loadPromos()
    } catch (error: any) {
      console.error('Failed to toggle promo status:', error)
      toast.error(error.message || 'Failed to update promo status')
    }
  }

  const copyToClipboard = async (code: string) => {
    await navigator.clipboard.writeText(code)
    setCopiedCode(code)
    toast.success('Promo code copied!')
    setTimeout(() => setCopiedCode(null), 2000)
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'UNIQUE':
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200'
      case 'EARLY_USER':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200'
      default:
        return 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200'
    }
  }

  const isExpired = (expiresAt: string) => {
    return new Date(expiresAt) < new Date()
  }

  const getProgressPercentage = (current: number, max: number) => {
    return Math.min((current / max) * 100, 100)
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading promo codes...</p>
        </div>
      </div>
    )
  }

  if (promos.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-12 text-center">
        <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">🎟️</span>
        </div>
        <h3 className="text-lg font-semibold mb-2">No Promo Codes Yet</h3>
        <p className="text-sm text-muted-foreground">
          Create your first promo code using the form above
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">All Promo Codes ({promos.length})</h3>
        <button
          onClick={loadPromos}
          className="flex items-center gap-2 px-3 py-2 border border-border rounded-lg hover:bg-muted transition text-sm"
        >
          <RefreshCw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      <div className="space-y-3">
        {promos.map((promo) => {
          const expired = isExpired(promo.expiresAt)
          const progress = getProgressPercentage(promo.currentClaims, promo.maxTotalClaims)
          const isShowingClaims = selectedPromo === promo.id

          return (
            <div key={promo.id} className="bg-card border border-border rounded-xl overflow-hidden">
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <code className="text-lg font-mono font-bold bg-muted px-3 py-1 rounded">
                        {promo.promoCode}
                      </code>
                      <button
                        onClick={() => copyToClipboard(promo.promoCode)}
                        className="p-1.5 hover:bg-muted rounded transition"
                      >
                        {copiedCode === promo.promoCode ? (
                          <Check className="w-4 h-4 text-green-500" />
                        ) : (
                          <Copy className="w-4 h-4 text-muted-foreground" />
                        )}
                      </button>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(promo.type)}`}>
                        {promo.type === 'EARLY_USER' ? 'Early User' : promo.type}
                      </span>
                    </div>
                    
                    <div className="flex gap-4 text-sm text-muted-foreground">
                      <span>💰 {Number(promo.tokenAmount).toLocaleString()} tokens</span>
                      <span>• {promo.currentClaims}/{promo.maxTotalClaims} claims</span>
                      <span>• Expires: {new Date(promo.expiresAt).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleViewClaims(promo.id)}
                      className="flex items-center gap-2 px-3 py-2 border border-border rounded-lg hover:bg-muted transition text-sm"
                    >
                      <Eye className="w-4 h-4" />
                      {isShowingClaims ? 'Hide' : 'View'} Claims
                    </button>
                    
                    <button
                      onClick={() => handleToggleActive(promo)}
                      className={`px-3 py-2 rounded-lg transition text-sm font-medium ${
                        promo.isActive
                          ? 'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900 dark:text-red-200'
                          : 'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900 dark:text-green-200'
                      }`}
                    >
                      {promo.isActive ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="w-full bg-muted rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        progress === 100
                          ? 'bg-red-500'
                          : expired
                          ? 'bg-gray-400'
                          : 'bg-green-500'
                      }`}
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {/* Status Badges */}
                <div className="flex gap-2">
                  {expired && (
                    <span className="px-2 py-1 bg-gray-200 text-gray-700 dark:bg-gray-800 dark:text-gray-300 rounded text-xs font-medium">
                      Expired
                    </span>
                  )}
                  {!promo.isActive && (
                    <span className="px-2 py-1 bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200 rounded text-xs font-medium">
                      Inactive
                    </span>
                  )}
                  {promo.currentClaims >= promo.maxTotalClaims && (
                    <span className="px-2 py-1 bg-orange-100 text-orange-700 dark:bg-orange-900 dark:text-orange-200 rounded text-xs font-medium">
                      Fully Claimed
                    </span>
                  )}
                  {promo.isActive && !expired && promo.currentClaims < promo.maxTotalClaims && (
                    <span className="px-2 py-1 bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200 rounded text-xs font-medium">
                      Active
                    </span>
                  )}
                </div>
              </div>

              {/* Claims List */}
              {isShowingClaims && (
                <div className="border-t border-border bg-muted/30 p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <h4 className="font-semibold text-sm">Claim History</h4>
                  </div>
                  
                  {loadingClaims ? (
                    <p className="text-sm text-muted-foreground">Loading claims...</p>
                  ) : claims.length === 0 ? (
                    <p className="text-sm text-muted-foreground">No claims yet</p>
                  ) : (
                    <div className="space-y-2 max-h-64 overflow-auto">
                      {claims.map((claim) => (
                        <div
                          key={claim.id}
                          className="flex items-center justify-between p-3 bg-card rounded-lg border border-border"
                        >
                          <div>
                            <p className="font-medium text-sm">
                              {claim.user?.profile?.displayName || claim.user?.profile?.username || 'Unknown User'}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              Claimed {new Date(claim.claimedAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-semibold text-green-600 dark:text-green-400">
                              +{Number(claim.tokensAwarded).toLocaleString()} tokens
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
