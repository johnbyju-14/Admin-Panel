"use client"

import { useState } from "react"
import AdminLayout from "@/components/layout/admin-layout"
import QuestLevelsTable from "@/components/quests/quest-levels-table"
import QuestLevelForm from "@/components/quests/quest-level-form"
import { type QuestLevel } from "@/lib/quest-levels-api"
import { toast } from "sonner"

export default function QuestLevelsPage() {
  const [showForm, setShowForm] = useState(false)
  const [editingLevel, setEditingLevel] = useState<QuestLevel | null>(null)
  const [listRefreshTrigger, setListRefreshTrigger] = useState(0)

  const handleCreateSuccess = () => {
    setShowForm(false)
    setListRefreshTrigger(t => t + 1)
    toast.success("Quest level created successfully!")
  }

  const handleEditSuccess = () => {
    setEditingLevel(null)
    setShowForm(false)
    setListRefreshTrigger(t => t + 1)
    toast.success("Quest level updated successfully!")
  }

  const handleEdit = (level: QuestLevel) => {
    setEditingLevel(level)
    setShowForm(true)
  }

  const handleCancel = () => {
    setShowForm(false)
    setEditingLevel(null)
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold">Quest Levels Management</h1>
              <p className="text-muted-foreground mt-1">
                Manage progression levels for quest completion
              </p>
            </div>
            {!showForm && (
              <button
                onClick={() => setShowForm(true)}
                className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 font-medium"
              >
                + Create New Level
              </button>
            )}
          </div>

          {/* Content */}
          {showForm ? (
            <QuestLevelForm
              mode={editingLevel ? 'edit' : 'create'}
              levelId={editingLevel?.id}
              initialData={editingLevel || undefined}
              onSuccess={editingLevel ? handleEditSuccess : handleCreateSuccess}
              onCancel={handleCancel}
            />
          ) : (
            <>
              {/* Info Card */}
              <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg p-4 mb-6">
                <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-1">
                  How Quest Levels Work
                </h3>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  <li>• Users automatically level up based on the number of successfully rewarded quests</li>
                  <li>• Threshold = number of rewarded quests required to reach that level</li>
                  <li>• Quests can optionally require a minimum level (restrict access)</li>
                  <li>• Levels should be sequential (1, 2, 3, 4...) for best UX</li>
                </ul>
              </div>

              {/* Quest Levels Table */}
              <QuestLevelsTable
                refreshToken={listRefreshTrigger}
                onEdit={handleEdit}
              />
            </>
          )}
        </div>
      </div>
    </AdminLayout>
  )
}
