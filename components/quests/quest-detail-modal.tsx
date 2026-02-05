"use client"

import { useEffect, useState } from "react"
import { getQuestById, publishQuest, pauseQuest, resumeQuest, archiveQuest } from "@/lib/quest-api"
import { toast } from "sonner"

interface QuestDetailModalProps {
  questId: string
  isOpen: boolean
  onClose: () => void
  onEdit?: (quest: any) => void
  onStatusChange?: () => void
}

export default function QuestDetailModal({ questId, isOpen, onClose, onEdit, onStatusChange }: QuestDetailModalProps) {
  const [quest, setQuest] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)

  useEffect(() => {
    if (isOpen && questId) {
      loadQuestDetails()
    }
  }, [isOpen, questId])

  const loadQuestDetails = async () => {
    setIsLoading(true)
    try {
      const response = await getQuestById(questId)
      if (response.success && response.data) {
        setQuest(response.data)
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to load quest details")
      onClose()
    } finally {
      setIsLoading(false)
    }
  }

  const handlePublish = async () => {
    if (!quest || isProcessing) return
    
    const confirmed = confirm(`Publish quest "${quest.title}"? This will make it visible to users.`)
    if (!confirmed) return

    setIsProcessing(true)
    try {
      const response = await publishQuest(questId)
      if (response.success) {
        toast.success(response.message || "Quest published successfully")
        await loadQuestDetails()
        onStatusChange?.()
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to publish quest")
    } finally {
      setIsProcessing(false)
    }
  }

  const handlePause = async () => {
    if (!quest || isProcessing) return
    
    const confirmed = confirm(`Pause quest "${quest.title}"? User progress will be preserved.`)
    if (!confirmed) return

    setIsProcessing(true)
    try {
      const response = await pauseQuest(questId)
      if (response.success) {
        toast.success(response.message || "Quest paused successfully")
        await loadQuestDetails()
        onStatusChange?.()
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to pause quest")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleResume = async () => {
    if (!quest || isProcessing) return
    
    const confirmed = confirm(`Resume quest "${quest.title}"? This will make it live again.`)
    if (!confirmed) return

    setIsProcessing(true)
    try {
      const response = await resumeQuest(questId)
      if (response.success) {
        toast.success(response.message || "Quest resumed successfully")
        await loadQuestDetails()
        onStatusChange?.()
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to resume quest")
    } finally {
      setIsProcessing(false)
    }
  }

  const handleArchive = async () => {
    if (!quest || isProcessing) return
    
    const confirmed = confirm(`Archive quest "${quest.title}"? This action cannot be undone.`)
    if (!confirmed) return

    setIsProcessing(true)
    try {
      const response = await archiveQuest(questId)
      if (response.success) {
        toast.success(response.message || "Quest archived successfully")
        onClose()
        onStatusChange?.()
      }
    } catch (error: any) {
      toast.error(error?.message || "Failed to archive quest")
    } finally {
      setIsProcessing(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-card border border-border rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-card border-b border-border p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <h2 className="text-2xl font-bold">{quest?.title || "Loading..."}</h2>
              {quest && (
                <p className="text-sm text-muted-foreground mt-1">
                  {quest.displayId} • {quest.status}
                </p>
              )}
            </div>
            <button
              onClick={onClose}
              className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition"
            >
              Close
            </button>
          </div>

          {/* Action Buttons */}
          {quest && (
            <div className="flex gap-2 flex-wrap">
              {/* Edit button - all statuses except ARCHIVED */}
              {quest.status !== 'ARCHIVED' && onEdit && (
                <button
                  onClick={() => onEdit(quest)}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Edit Quest
                </button>
              )}

              {/* Publish / Launch now - DRAFT or SCHEDULED */}
              {(quest.status === 'DRAFT' || quest.status === 'SCHEDULED') && (
                <button
                  onClick={handlePublish}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  {quest.status === 'SCHEDULED' ? 'Launch now' : 'Publish'}
                </button>
              )}

              {/* Pause button - LIVE only */}
              {quest.status === 'LIVE' && (
                <button
                  onClick={handlePause}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Pause
                </button>
              )}

              {/* Resume button - PAUSED only */}
              {quest.status === 'PAUSED' && (
                <button
                  onClick={handleResume}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Resume
                </button>
              )}

              {/* Archive button - all except ARCHIVED */}
              {quest.status !== 'ARCHIVED' && (
                <button
                  onClick={handleArchive}
                  disabled={isProcessing}
                  className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm"
                >
                  Archive
                </button>
              )}
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin mx-auto mb-4" />
              <p className="text-muted-foreground">Loading quest details...</p>
            </div>
          ) : quest ? (
            <div className="space-y-6">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Display ID</label>
                  <p className="mt-1 font-mono text-sm">{quest.displayId}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Status</label>
                  <p className="mt-1">
                    <span className={`px-2 py-1 rounded text-xs ${
                      quest.status === 'LIVE' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                      quest.status === 'DRAFT' ? 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200' :
                      quest.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                      quest.status === 'PAUSED' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                      'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
                    }`}>
                      {quest.status}
                    </span>
                  </p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Category</label>
                  <p className="mt-1">{quest.category}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Subcategory</label>
                  <p className="mt-1">{quest.subcategory?.name || "-"}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Priority</label>
                  <p className="mt-1">{quest.priority}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Featured</label>
                  <p className="mt-1">{quest.isFeatured ? "Yes" : "No"}</p>
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Description</label>
                <p className="mt-1 text-sm whitespace-pre-wrap">{quest.description}</p>
              </div>

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Launch Date</label>
                  <p className="mt-1 text-sm">{new Date(quest.launchAt).toLocaleString()}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Expiration Date</label>
                  <p className="mt-1 text-sm">{new Date(quest.expiresAt).toLocaleString()}</p>
                </div>
              </div>

              {/* Requirements */}
              {quest.requirements && quest.requirements.length > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Requirements</label>
                  <div className="mt-2 space-y-2">
                    {quest.requirements.map((req: any, index: number) => (
                      <div key={index} className="p-3 bg-muted/50 rounded-lg border border-border">
                        <p className="font-medium text-sm">{req.title}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Action: {req.action} • Proof: {req.proofType}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reward Pool */}
              {quest.rewardPool && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Reward Pool</label>
                  <div className="mt-2 p-3 bg-muted/50 rounded-lg border border-border">
                    <p className="text-sm">Token Reward: {quest.rewardPool.tokenReward}</p>
                    <p className="text-sm">Total Allocated: {quest.rewardPool.totalAllocated}</p>
                    <p className="text-sm">Remaining: {quest.rewardPool.remaining}</p>
                  </div>
                </div>
              )}

              {/* Stats */}
              {quest.stats && Object.keys(quest.stats).length > 0 && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Participation Stats</label>
                  <div className="mt-2 grid grid-cols-3 gap-2">
                    {Object.entries(quest.stats).map(([status, count]) => (
                      <div key={status} className="p-3 bg-muted/50 rounded-lg border border-border text-center">
                        <p className="text-xs text-muted-foreground">{status}</p>
                        <p className="text-lg font-bold mt-1">{count as number}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Quest not found</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
