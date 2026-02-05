"use client"

import { useState, useEffect } from "react"
import { CheckCircle, XCircle, Eye, Loader2, X, Clock, Building2, Gift, Calendar } from "lucide-react"
import {
  listPendingQuests,
  approveQuest,
  rejectQuest,
  type PendingQuest,
} from "@/lib/quest-approval-api"

export default function QuestApprovalsClient() {
  const [quests, setQuests] = useState<PendingQuest[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [selectedQuest, setSelectedQuest] = useState<PendingQuest | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  useEffect(() => {
    fetchQuests()
  }, [])

  const fetchQuests = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await listPendingQuests({
        page: 1,
        limit: 100,
      })
      setQuests(response.data || [])
    } catch (err: any) {
      console.error("Error fetching pending quests:", err)
      setError(err.message || "Failed to load pending quests")
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (quest: PendingQuest) => {
    if (!confirm(`Are you sure you want to approve "${quest.title}"?`)) return

    try {
      setActionLoading(quest.questId)
      await approveQuest(quest.questId)
      await fetchQuests()
      alert("Quest approved successfully!")
      if (selectedQuest?.questId === quest.questId) {
        setShowDetails(false)
        setSelectedQuest(null)
      }
    } catch (err: any) {
      console.error("Error approving quest:", err)
      alert(err.message || "Failed to approve quest")
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (quest: PendingQuest) => {
    const reason = prompt("Please provide a reason for rejection:")
    if (!reason || reason.trim().length === 0) return

    try {
      setActionLoading(quest.questId)
      await rejectQuest(quest.questId, reason)
      await fetchQuests()
      alert("Quest rejected successfully!")
      if (selectedQuest?.questId === quest.questId) {
        setShowDetails(false)
        setSelectedQuest(null)
      }
    } catch (err: any) {
      console.error("Error rejecting quest:", err)
      alert(err.message || "Failed to reject quest")
    } finally {
      setActionLoading(null)
    }
  }

  const handleViewDetails = (quest: PendingQuest) => {
    setSelectedQuest(quest)
    setShowDetails(true)
  }

  const getMainCategoryBadge = (category: string) => {
    const badges: Record<string, { color: string; bg: string; border: string }> = {
      PARTNER: { color: "text-blue-400", bg: "bg-blue-500/20", border: "border-blue-500/30" },
      UGQ: { color: "text-purple-400", bg: "bg-purple-500/20", border: "border-purple-500/30" },
      QUEGA: { color: "text-green-400", bg: "bg-green-500/20", border: "border-green-500/30" },
    }
    const badge = badges[category] || badges.PARTNER
    return (
      <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${badge.color} ${badge.bg} ${badge.border} border`}>
        {category}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <span className="ml-3 text-muted-foreground">Loading pending quests...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <XCircle className="w-12 h-12 text-destructive mb-4" />
        <h2 className="text-xl font-bold mb-2">Error</h2>
        <p className="text-muted-foreground mb-4">{error}</p>
        <button
          onClick={fetchQuests}
          className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold mb-2">Quest Approvals</h1>
        <p className="text-muted-foreground">
          Review and approve partner quests that require admin approval
        </p>
      </div>

      {quests.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-card border rounded-lg">
          <CheckCircle className="w-16 h-16 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">No Pending Quests</h2>
          <p className="text-muted-foreground">All quests have been reviewed.</p>
        </div>
      ) : (
        <div className="bg-card border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Quest ID</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Title</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Category</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Partner</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Reward</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Created</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {quests.map((quest) => (
                  <tr key={quest._id} className="border-t hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <p className="text-xs font-mono text-muted-foreground">{quest.questId}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{quest.title}</p>
                      {quest.description && (
                        <p className="text-sm text-muted-foreground line-clamp-1">
                          {quest.description}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">{getMainCategoryBadge(quest.mainCategory)}</td>
                    <td className="px-4 py-3">
                      {quest.partnerDetails ? (
                        <div className="flex items-center gap-2">
                          {quest.partnerDetails.logo && (
                            <img
                              src={quest.partnerDetails.logo}
                              alt={quest.partnerDetails.partnerName}
                              className="w-6 h-6 rounded"
                            />
                          )}
                          <span className="text-sm">{quest.partnerDetails.partnerName}</span>
                        </div>
                      ) : (
                        <span className="text-sm text-muted-foreground">N/A</span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        {quest.reward?.tokens > 0 && (
                          <span className="text-sm">🟠 {quest.reward.tokens} tokens</span>
                        )}
                        {quest.reward?.xp > 0 && (
                          <span className="text-sm">⭐ {quest.reward.xp} XP</span>
                        )}
                        {(!quest.reward?.tokens && !quest.reward?.xp) && (
                          <span className="text-sm text-muted-foreground">No rewards</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-muted-foreground">
                        {new Date(quest.createdAt).toLocaleDateString()}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewDetails(quest)}
                          disabled={actionLoading === quest.questId}
                          className="p-2 hover:bg-muted rounded transition-colors"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleApprove(quest)}
                          disabled={actionLoading === quest.questId}
                          className="p-2 hover:bg-green-500/20 rounded transition-colors text-green-400"
                          title="Approve"
                        >
                          {actionLoading === quest.questId ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <CheckCircle size={16} />
                          )}
                        </button>
                        <button
                          onClick={() => handleReject(quest)}
                          disabled={actionLoading === quest.questId}
                          className="p-2 hover:bg-red-500/20 rounded transition-colors text-red-400"
                          title="Reject"
                        >
                          {actionLoading === quest.questId ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <XCircle size={16} />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Quest Details Modal */}
      {showDetails && selectedQuest && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Quest Details</h2>
                <button
                  onClick={() => {
                    setShowDetails(false)
                    setSelectedQuest(null)
                  }}
                  className="p-2 hover:bg-muted rounded"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2">Basic Information</h3>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Quest ID:</span>
                      <span className="font-mono text-sm">{selectedQuest.questId}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Title:</span>
                      <span className="font-medium">{selectedQuest.title}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Category:</span>
                      {getMainCategoryBadge(selectedQuest.mainCategory)}
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Sub Category:</span>
                      <span>{selectedQuest.subCategory}</span>
                    </div>
                    {selectedQuest.description && (
                      <div>
                        <span className="text-muted-foreground">Description:</span>
                        <p className="mt-1">{selectedQuest.description}</p>
                      </div>
                    )}
                  </div>
                </div>

                {selectedQuest.partnerDetails && (
                  <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <Building2 size={20} />
                      Partner Information
                    </h3>
                    <div className="bg-muted p-4 rounded-lg space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Partner Name:</span>
                        <span>{selectedQuest.partnerDetails.partnerName}</span>
                      </div>
                      {selectedQuest.partnerDetails.logo && (
                        <div>
                          <span className="text-muted-foreground">Logo:</span>
                          <img
                            src={selectedQuest.partnerDetails.logo}
                            alt={selectedQuest.partnerDetails.partnerName}
                            className="w-16 h-16 rounded mt-2"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Gift size={20} />
                    Rewards
                  </h3>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Tokens:</span>
                      <span>{selectedQuest.reward?.tokens || 0}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">XP:</span>
                      <span>{selectedQuest.reward?.xp || 0}</span>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Calendar size={20} />
                    Dates
                  </h3>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Launch Date:</span>
                      <span>{new Date(selectedQuest.launchAt).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Expiration Date:</span>
                      <span>{new Date(selectedQuest.expiresAt).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Created At:</span>
                      <span>{new Date(selectedQuest.createdAt).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    onClick={() => handleApprove(selectedQuest)}
                    disabled={actionLoading === selectedQuest.questId}
                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {actionLoading === selectedQuest.questId ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <>
                        <CheckCircle size={18} />
                        Approve Quest
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleReject(selectedQuest)}
                    disabled={actionLoading === selectedQuest.questId}
                    className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {actionLoading === selectedQuest.questId ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <>
                        <XCircle size={18} />
                        Reject Quest
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

