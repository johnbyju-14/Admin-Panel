"use client"

import { useState, useEffect } from "react"
import { CheckCircle, XCircle, Eye, Loader2, X, Clock, User, Gift, FileText, Image as ImageIcon } from "lucide-react"
import {
  listSubmittedQuestProgress,
  verifyQuestProgress,
  rejectQuestProgress,
  type SubmittedQuestProgress,
} from "@/lib/quest-progress-api"

export default function QuestVerificationsClient() {
  const [progressList, setProgressList] = useState<SubmittedQuestProgress[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [selectedProgress, setSelectedProgress] = useState<SubmittedQuestProgress | null>(null)
  const [showDetails, setShowDetails] = useState(false)
  const [filter, setFilter] = useState<"all" | "QUEGA" | "PARTNER" | "UGQ">("all")

  useEffect(() => {
    fetchProgress()
  }, [filter])

  const fetchProgress = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await listSubmittedQuestProgress({
        page: 1,
        limit: 100,
        mainCategory: filter === "all" ? undefined : filter,
      })
      setProgressList(response.data || [])
    } catch (err: any) {
      console.error("Error fetching submitted quest progress:", err)
      setError(err.message || "Failed to load submitted quest progress")
    } finally {
      setLoading(false)
    }
  }

  const getUserId = (progress: SubmittedQuestProgress): string => {
    if (typeof progress.userId === 'string') {
      return progress.userId
    }
    return (progress.userId as any)?._id || progress.userId || ''
  }

  const getQuestId = (progress: SubmittedQuestProgress): string => {
    if (typeof progress.questId === 'string') {
      return progress.questId
    }
    return (progress.questId as any)?.questId || progress.questId || ''
  }

  const getQuestTitle = (progress: SubmittedQuestProgress): string => {
    if (typeof progress.questId === 'object') {
      return progress.questId.title || 'Unknown Quest'
    }
    return 'Unknown Quest'
  }

  const getUserName = (progress: SubmittedQuestProgress): string => {
    if (typeof progress.userId === 'object') {
      return progress.userId.name || progress.userId.email || 'Unknown User'
    }
    return 'Unknown User'
  }

  const getUserEmail = (progress: SubmittedQuestProgress): string => {
    if (typeof progress.userId === 'object') {
      return progress.userId.email || ''
    }
    return ''
  }

  const getMainCategory = (progress: SubmittedQuestProgress): string => {
    if (typeof progress.questId === 'object') {
      return progress.questId.mainCategory || 'UNKNOWN'
    }
    return 'UNKNOWN'
  }

  const handleVerify = async (progress: SubmittedQuestProgress) => {
    if (!confirm(`Are you sure you want to verify this quest completion by ${getUserName(progress)}?`)) return

    const questId = getQuestId(progress)
    const userId = getUserId(progress)

    if (!questId || !userId) {
      alert("Invalid quest or user ID")
      return
    }

    try {
      setActionLoading(progress._id)
      await verifyQuestProgress(questId, userId)
      await fetchProgress()
      alert("Quest progress verified successfully!")
      if (selectedProgress?._id === progress._id) {
        setShowDetails(false)
        setSelectedProgress(null)
      }
    } catch (err: any) {
      console.error("Error verifying quest progress:", err)
      alert(err.message || "Failed to verify quest progress")
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (progress: SubmittedQuestProgress) => {
    const reason = prompt("Please provide a reason for rejection:")
    if (!reason || reason.trim().length === 0) return

    const questId = getQuestId(progress)
    const userId = getUserId(progress)

    if (!questId || !userId) {
      alert("Invalid quest or user ID")
      return
    }

    try {
      setActionLoading(progress._id)
      await rejectQuestProgress(questId, userId, reason)
      await fetchProgress()
      alert("Quest progress rejected successfully!")
      if (selectedProgress?._id === progress._id) {
        setShowDetails(false)
        setSelectedProgress(null)
      }
    } catch (err: any) {
      console.error("Error rejecting quest progress:", err)
      alert(err.message || "Failed to reject quest progress")
    } finally {
      setActionLoading(null)
    }
  }

  const handleViewDetails = (progress: SubmittedQuestProgress) => {
    setSelectedProgress(progress)
    setShowDetails(true)
  }

  const getMainCategoryBadge = (category: string) => {
    const badges: Record<string, { color: string; bg: string; border: string }> = {
      PARTNER: { color: "text-blue-400", bg: "bg-blue-500/20", border: "border-blue-500/30" },
      UGQ: { color: "text-purple-400", bg: "bg-purple-500/20", border: "border-purple-500/30" },
      QUEGA: { color: "text-green-400", bg: "bg-green-500/20", border: "border-green-500/30" },
    }
    const badge = badges[category] || badges.QUEGA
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
        <span className="ml-3 text-muted-foreground">Loading submitted quests...</span>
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
          onClick={fetchProgress}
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
        <h1 className="text-3xl font-bold mb-2">Quest Verifications</h1>
        <p className="text-muted-foreground">
          Review and verify quest completions submitted by users
        </p>
      </div>

      {/* Filter */}
      <div className="mb-4 flex gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-lg transition ${
            filter === "all"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter("QUEGA")}
          className={`px-4 py-2 rounded-lg transition ${
            filter === "QUEGA"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          QUEGA
        </button>
        <button
          onClick={() => setFilter("PARTNER")}
          className={`px-4 py-2 rounded-lg transition ${
            filter === "PARTNER"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          Partner
        </button>
        <button
          onClick={() => setFilter("UGQ")}
          className={`px-4 py-2 rounded-lg transition ${
            filter === "UGQ"
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          UGQ
        </button>
      </div>

      {progressList.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 bg-card border rounded-lg">
          <CheckCircle className="w-16 h-16 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">No Submissions Pending</h2>
          <p className="text-muted-foreground">All quest completions have been reviewed.</p>
        </div>
      ) : (
        <div className="bg-card border rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-muted">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Quest</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">User</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Category</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Progress</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Submitted</th>
                  <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody>
                {progressList.map((progress) => (
                  <tr key={progress._id} className="border-t hover:bg-muted/50">
                    <td className="px-4 py-3">
                      <p className="font-medium">{getQuestTitle(progress)}</p>
                      <p className="text-xs font-mono text-muted-foreground">{getQuestId(progress)}</p>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{getUserName(progress)}</p>
                      {getUserEmail(progress) && (
                        <p className="text-sm text-muted-foreground">{getUserEmail(progress)}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">{getMainCategoryBadge(getMainCategory(progress))}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">
                          {progress.progress?.currentStep || 0} / {progress.progress?.totalSteps || 0}
                        </span>
                        <div className="w-20 h-2 bg-muted rounded-full overflow-hidden">
                          <div
                            className="h-full bg-primary transition-all"
                            style={{
                              width: `${((progress.progress?.currentStep || 0) / (progress.progress?.totalSteps || 1)) * 100}%`
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <p className="text-sm text-muted-foreground">
                        {new Date(progress.submittedAt || progress.createdAt).toLocaleString()}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewDetails(progress)}
                          disabled={actionLoading === progress._id}
                          className="p-2 hover:bg-muted rounded transition-colors"
                          title="View Details"
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          onClick={() => handleVerify(progress)}
                          disabled={actionLoading === progress._id}
                          className="p-2 hover:bg-green-500/20 rounded transition-colors text-green-400"
                          title="Verify"
                        >
                          {actionLoading === progress._id ? (
                            <Loader2 size={16} className="animate-spin" />
                          ) : (
                            <CheckCircle size={16} />
                          )}
                        </button>
                        <button
                          onClick={() => handleReject(progress)}
                          disabled={actionLoading === progress._id}
                          className="p-2 hover:bg-red-500/20 rounded transition-colors text-red-400"
                          title="Reject"
                        >
                          {actionLoading === progress._id ? (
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

      {/* Progress Details Modal */}
      {showDetails && selectedProgress && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border rounded-lg max-w-4xl w-full max-h-[90vh] overflow-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-2xl font-bold">Quest Completion Details</h2>
                <button
                  onClick={() => {
                    setShowDetails(false)
                    setSelectedProgress(null)
                  }}
                  className="p-2 hover:bg-muted rounded"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <FileText size={20} />
                    Quest Information
                  </h3>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Quest Title:</span>
                      <span className="font-medium">{getQuestTitle(selectedProgress)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Quest ID:</span>
                      <span className="font-mono text-sm">{getQuestId(selectedProgress)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Category:</span>
                      {getMainCategoryBadge(getMainCategory(selectedProgress))}
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <User size={20} />
                    User Information
                  </h3>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Name:</span>
                      <span className="font-medium">{getUserName(selectedProgress)}</span>
                    </div>
                    {getUserEmail(selectedProgress) && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Email:</span>
                        <span>{getUserEmail(selectedProgress)}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold mb-2 flex items-center gap-2">
                    <Clock size={20} />
                    Progress Details
                  </h3>
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Steps Completed:</span>
                      <span>
                        {selectedProgress.progress?.currentStep || 0} / {selectedProgress.progress?.totalSteps || 0}
                      </span>
                    </div>
                    {selectedProgress.progress?.checkpoints && (
                      <div>
                        <span className="text-muted-foreground">Checkpoints:</span>
                        <div className="mt-2 space-y-1">
                          {selectedProgress.progress.checkpoints.map((cp, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-sm">
                              <CheckCircle
                                size={16}
                                className={cp.completed ? "text-green-400" : "text-muted-foreground"}
                              />
                              <span>Step {cp.step}: {cp.completed ? "Completed" : "Not completed"}</span>
                              {cp.completedAt && (
                                <span className="text-muted-foreground text-xs">
                                  ({new Date(cp.completedAt).toLocaleString()})
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {selectedProgress.proof && (
                  <div>
                    <h3 className="font-semibold mb-2 flex items-center gap-2">
                      <ImageIcon size={20} />
                      Proof
                    </h3>
                    <div className="bg-muted p-4 rounded-lg space-y-2">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Type:</span>
                        <span>{selectedProgress.proof.type || "N/A"}</span>
                      </div>
                      {selectedProgress.proof.url && (
                        <div>
                          <span className="text-muted-foreground">URL:</span>
                          <a
                            href={selectedProgress.proof.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline ml-2"
                          >
                            View Proof
                          </a>
                        </div>
                      )}
                      {selectedProgress.proof.description && (
                        <div>
                          <span className="text-muted-foreground">Description:</span>
                          <p className="mt-1">{selectedProgress.proof.description}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {selectedProgress.notes && (
                  <div>
                    <h3 className="font-semibold mb-2">Notes</h3>
                    <div className="bg-muted p-4 rounded-lg">
                      <p>{selectedProgress.notes}</p>
                    </div>
                  </div>
                )}

                <div>
                  <h3 className="font-semibold mb-2">Submission Date</h3>
                  <div className="bg-muted p-4 rounded-lg">
                    <p>{new Date(selectedProgress.submittedAt || selectedProgress.createdAt).toLocaleString()}</p>
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <button
                    onClick={() => handleVerify(selectedProgress)}
                    disabled={actionLoading === selectedProgress._id}
                    className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {actionLoading === selectedProgress._id ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <>
                        <CheckCircle size={18} />
                        Verify Completion
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleReject(selectedProgress)}
                    disabled={actionLoading === selectedProgress._id}
                    className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center justify-center gap-2"
                  >
                    {actionLoading === selectedProgress._id ? (
                      <Loader2 size={18} className="animate-spin" />
                    ) : (
                      <>
                        <XCircle size={18} />
                        Reject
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

