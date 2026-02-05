"use client"

import { useState, useEffect } from "react"
import { createQuestLevel, updateQuestLevel, type CreateQuestLevelDto, type UpdateQuestLevelDto, type QuestLevel } from "@/lib/quest-levels-api"
import { toast } from "sonner"

interface QuestLevelFormProps {
  mode?: 'create' | 'edit'
  levelId?: string
  initialData?: QuestLevel
  onSuccess?: () => void
  onCancel?: () => void
}

export default function QuestLevelForm({
  mode = 'create',
  levelId,
  initialData,
  onSuccess,
  onCancel
}: QuestLevelFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [formData, setFormData] = useState({
    levelNumber: 1,
    name: "",
    threshold: 0,
    description: "",
    isActive: true
  })

  // Populate form with initial data in edit mode
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setFormData({
        levelNumber: initialData.levelNumber,
        name: initialData.name,
        threshold: initialData.threshold,
        description: initialData.description || "",
        isActive: initialData.isActive
      })
    }
  }, [mode, initialData])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    
    if (type === 'number') {
      setFormData(prev => ({ ...prev, [name]: Number(value) || 0 }))
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!formData.name.trim()) {
      toast.error('Level name is required')
      return
    }

    if (formData.name.length > 50) {
      toast.error('Level name must be 50 characters or less')
      return
    }

    if (formData.levelNumber < 1) {
      toast.error('Level number must be at least 1')
      return
    }

    if (formData.threshold < 0) {
      toast.error('Threshold must be 0 or greater')
      return
    }

    setIsSubmitting(true)

    try {
      if (mode === 'edit' && levelId) {
        // Update existing level
        const updateData: UpdateQuestLevelDto = {
          name: formData.name,
          threshold: formData.threshold,
          description: formData.description || undefined,
          isActive: formData.isActive
        }
        
        const result = await updateQuestLevel(levelId, updateData)
        
        if (result.success) {
          toast.success('Quest level updated successfully!')
          onSuccess?.()
        } else {
          toast.error(result.message || 'Failed to update quest level')
        }
      } else {
        // Create new level
        const createData: CreateQuestLevelDto = {
          levelNumber: formData.levelNumber,
          name: formData.name,
          threshold: formData.threshold,
          description: formData.description || undefined
        }
        
        const result = await createQuestLevel(createData)
        
        if (result.success) {
          toast.success('Quest level created successfully!')
          onSuccess?.()
        } else {
          toast.error(result.message || 'Failed to create quest level')
        }
      }
    } catch (error: any) {
      console.error('Failed to save quest level:', error)
      toast.error(error.message || 'Failed to save quest level')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6">
      <h2 className="text-2xl font-bold mb-6">
        {mode === 'edit' ? 'Edit Quest Level' : 'Create New Quest Level'}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Level Number */}
          <div>
            <label htmlFor="levelNumber" className="block text-sm font-medium mb-2">
              Level Number *
            </label>
            <input
              type="number"
              id="levelNumber"
              name="levelNumber"
              value={formData.levelNumber}
              onChange={handleChange}
              disabled={mode === 'edit'} // Can't change level number after creation
              min={1}
              required
              className="w-full px-4 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
            />
            {mode === 'edit' && (
              <p className="text-xs text-muted-foreground mt-1">
                Level number cannot be changed after creation
              </p>
            )}
          </div>

          {/* Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-2">
              Name *
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              maxLength={50}
              required
              placeholder="e.g., Challenger, Explorer, Master"
              className="w-full px-4 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
          </div>

          {/* Threshold */}
          <div>
            <label htmlFor="threshold" className="block text-sm font-medium mb-2">
              Threshold (Rewarded Quests Required) *
            </label>
            <input
              type="number"
              id="threshold"
              name="threshold"
              value={formData.threshold}
              onChange={handleChange}
              min={0}
              required
              placeholder="e.g., 0, 5, 15, 30"
              className="w-full px-4 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <p className="text-xs text-muted-foreground mt-1">
              Number of successfully rewarded quests required to reach this level
            </p>
          </div>

          {/* Active Status (Edit mode only) */}
          {mode === 'edit' && (
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="isActive"
                name="isActive"
                checked={formData.isActive}
                onChange={handleChange}
                className="h-4 w-4 text-primary border-gray-300 rounded focus:ring-primary"
              />
              <label htmlFor="isActive" className="text-sm font-medium">
                Active
              </label>
            </div>
          )}
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium mb-2">
            Description
          </label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows={3}
            placeholder="e.g., Complete 5 quests to prove yourself as a Challenger"
            className="w-full px-4 py-2 bg-background border border-input rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-6 py-2 border border-input rounded-lg hover:bg-muted disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : mode === 'edit' ? 'Update Level' : 'Create Level'}
          </button>
        </div>
      </form>
    </div>
  )
}
