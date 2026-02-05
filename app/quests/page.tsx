"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import AdminLayout from "@/components/layout/admin-layout"
import QuestList from "@/components/quests/quest-list"
import QuestDetailModal from "@/components/quests/quest-detail-modal"
import { toast } from "sonner"

export default function QuestsPage() {
  const router = useRouter()
  const [questsRefreshToken, setQuestsRefreshToken] = useState(0)
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null)
  const [showQuestDetail, setShowQuestDetail] = useState(false)

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <div className="flex justify-between items-start">
              <div>
                <h1 className="text-3xl font-bold mb-2">All Quests</h1>
                <p className="text-muted-foreground">
                  Browse and manage all quests in the system
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => router.push("/create-quest")}
                  className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-medium"
                >
                  Create Quest
                </button>
                <button
                  onClick={() => router.push("/create-social-quest")}
                  className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition font-medium"
                >
                  Create Social Quest
                </button>
              </div>
            </div>
          </div>

          {/* Quest List */}
          <QuestList
            refreshToken={questsRefreshToken}
            onEdit={(quest) => {
              setSelectedQuestId(quest.id)
              setShowQuestDetail(true)
            }}
          />
        </div>
      </div>

      {/* Quest Detail Modal */}
      {selectedQuestId && (
        <QuestDetailModal
          questId={selectedQuestId}
          isOpen={showQuestDetail}
          onClose={() => {
            setShowQuestDetail(false)
            setSelectedQuestId(null)
          }}
          onEdit={(quest) => {
            // Navigate to edit page instead of inline editing
            router.push(`/edit-quest/${quest.id}`)
          }}
          onStatusChange={() => {
            setQuestsRefreshToken(t => t + 1)
            toast.success("Quest status updated")
          }}
        />
      )}
    </AdminLayout>
  )
}
