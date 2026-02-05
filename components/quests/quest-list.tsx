"use client"

import { useEffect, useState } from "react"
import { getAllQuests } from "@/lib/quest-api"
import { toast } from "sonner"

interface QuestItem {
  id: string
  displayId: string
  title: string
  status: string
  launchAt: string
  expiresAt: string
  category: string
  priority: number
  isFeatured: boolean
  subcategory?: {
    id: string
    name: string
  }
  [key: string]: any
}

interface QuestListProps {
  refreshToken?: number
  onEdit?: (quest: QuestItem) => void
}

export default function QuestList({ refreshToken, onEdit }: QuestListProps) {
  const [quests, setQuests] = useState<QuestItem[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const loadQuests = async () => {
    setIsLoading(true)
    try {
      const response = await getAllQuests({ category: "QUEGA" })
      if (response.success && response.data) {
        setQuests(response.data)
      } else {
        setQuests([])
      }
    } catch (error: any) {
      console.error('Failed to load quests:', error)
      toast.error(error?.message || "Failed to load quests")
      setQuests([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    loadQuests()
  }, [refreshToken])

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-xl font-bold">QUEGA Quests</h2>
          <p className="text-sm text-muted-foreground">View all QUEGA quests</p>
        </div>
        <button
          onClick={loadQuests}
          disabled={isLoading}
          className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition disabled:opacity-50"
        >
          {isLoading ? "Refreshing..." : "Refresh"}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
          <thead>
            <tr className="text-left text-muted-foreground border-b border-border">
              <th className="py-2 pr-4">Title</th>
              <th className="py-2 pr-4">Display ID</th>
              <th className="py-2 pr-4">Status</th>
              <th className="py-2 pr-4">Subcategory</th>
              <th className="py-2 pr-4">Priority</th>
              <th className="py-2 pr-4">Launch</th>
              <th className="py-2 pr-4">Expires</th>
              <th className="py-2 pr-4">Actions</th>
            </tr>
          </thead>
          <tbody>
            {quests.length === 0 && (
              <tr>
                <td className="py-4 text-muted-foreground" colSpan={8}>
                  {isLoading ? "Loading quests..." : "No quests found"}
                </td>
              </tr>
            )}
            {quests.map((quest) => (
              <tr key={quest.id} className="border-b border-border/60">
                <td className="py-2 pr-4 font-medium">{quest.title}</td>
                <td className="py-2 pr-4 text-xs font-mono">{quest.displayId}</td>
                <td className="py-2 pr-4">
                  <span className={`px-2 py-1 rounded text-xs ${
                    quest.status === 'LIVE' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                    quest.status === 'DRAFT' ? 'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200' :
                    quest.status === 'SCHEDULED' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
                    quest.status === 'PAUSED' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' :
                    quest.status === 'EXPIRED' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                    'bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-200'
                  }`}>
                    {quest.status}
                  </span>
                </td>
                <td className="py-2 pr-4">{quest.subcategory?.name || "-"}</td>
                <td className="py-2 pr-4">{quest.priority}</td>
                <td className="py-2 pr-4 text-xs">
                  {new Date(quest.launchAt).toLocaleString()}
                </td>
                <td className="py-2 pr-4 text-xs">
                  {new Date(quest.expiresAt).toLocaleString()}
                </td>
                <td className="py-2 pr-4">
                  <button
                    type="button"
                    onClick={() => onEdit?.(quest)}
                    className="px-3 py-1 border border-border rounded-md hover:bg-muted transition text-xs"
                  >
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

