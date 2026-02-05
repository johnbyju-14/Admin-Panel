"use client"

import { useState, useEffect } from "react"
import { getAllQuestLevels, deleteQuestLevel, type QuestLevel } from "@/lib/quest-levels-api"
import { toast } from "sonner"

interface QuestLevelsTableProps {
  refreshToken: number
  onEdit: (level: QuestLevel) => void
}

export default function QuestLevelsTable({ refreshToken, onEdit }: QuestLevelsTableProps) {
  const [levels, setLevels] = useState<QuestLevel[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  useEffect(() => {
    loadLevels()
  }, [refreshToken])

  const loadLevels = async () => {
    setIsLoading(true)
    try {
      const response = await getAllQuestLevels()
      if (response.success && Array.isArray(response.data)) {
        // Sort by level number ascending
        const sortedLevels = response.data.sort((a, b) => a.levelNumber - b.levelNumber)
        setLevels(sortedLevels)
      }
    } catch (error: any) {
      console.error('Failed to load quest levels:', error)
      toast.error('Failed to load quest levels')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async (level: QuestLevel) => {
    if (!confirm(
      `Are you sure you want to delete Level ${level.levelNumber} (${level.name})?\n\n` +
      `This action cannot be undone. Quests with this minLevel will have it set to NULL.`
    )) {
      return
    }

    setDeletingId(level.id)
    try {
      const result = await deleteQuestLevel(level.id)
      if (result.success) {
        toast.success(`Level ${level.levelNumber} deleted successfully`)
        loadLevels()
      } else {
        toast.error(result.message || 'Failed to delete quest level')
      }
    } catch (error: any) {
      console.error('Failed to delete quest level:', error)
      if (error.message?.includes('users are currently at this level')) {
        toast.error(`Cannot delete: Users are currently at Level ${level.levelNumber}`)
      } else {
        toast.error(error.message || 'Failed to delete quest level')
      }
    } finally {
      setDeletingId(null)
    }
  }

  if (isLoading) {
    return (
      <div className="bg-card border border-border rounded-xl p-6">
        <p className="text-muted-foreground">Loading quest levels...</p>
      </div>
    )
  }

  if (levels.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-6">
        <p className="text-muted-foreground">No quest levels found. Run the quest levels seeder first!</p>
      </div>
    )
  }

  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-muted">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Level</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Threshold</th>
              <th className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider">Description</th>
              <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-center text-xs font-medium uppercase tracking-wider">Users</th>
              <th className="px-6 py-3 text-right text-xs font-medium uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {levels.map((level) => (
              <tr key={level.id} className="hover:bg-muted/50">
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="flex-shrink-0 h-10 w-10 bg-primary/10 rounded-full flex items-center justify-center">
                      <span className="text-lg font-bold text-primary">{level.levelNumber}</span>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm font-medium">{level.name}</div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <div className="text-sm text-muted-foreground">
                    {level.threshold === 0 ? 'Default' : `${level.threshold} quests`}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="text-sm text-muted-foreground max-w-md truncate">
                    {level.description || '-'}
                  </div>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
                    level.isActive 
                      ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' 
                      : 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
                  }`}>
                    {level.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-center">
                  <span className="text-sm text-muted-foreground">
                    {level.userCount !== undefined ? level.userCount : '-'}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                  <button
                    onClick={() => onEdit(level)}
                    className="text-primary hover:text-primary/80"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(level)}
                    disabled={deletingId === level.id}
                    className="text-destructive hover:text-destructive/80 disabled:opacity-50"
                  >
                    {deletingId === level.id ? 'Deleting...' : 'Delete'}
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
