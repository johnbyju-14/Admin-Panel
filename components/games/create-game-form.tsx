"use client"

import { useState, useEffect } from "react"
import { createGameWithFile, updateGameWithFile, type CreateGameDto, type Game } from "@/lib/quest-api"
import { toast } from "sonner"

interface CreateGameFormProps {
  mode?: 'create' | 'edit'
  gameId?: string
  initialData?: Game
  onSuccess?: () => void
  onCancel?: () => void
}

const GAME_MODES = ["PVC", "PVP"] as const
const POINT_SYSTEMS = ["FIXED", "INFINITE"] as const
const CATEGORY_TYPES = ["FINITE", "INFINITE"] as const
const CATEGORY_SUBTYPES = ["STRATEGY", "PUZZLE", "ACTION", "SPORT", "RACING", "ARCADE", "CASUAL"] as const

export default function CreateGameForm({
  mode = 'create',
  gameId,
  initialData,
  onSuccess,
  onCancel
}: CreateGameFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [howToPlaySteps, setHowToPlaySteps] = useState<string[]>([''])
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("")

  const [formData, setFormData] = useState<CreateGameDto>({
    name: "",
    type: "FINITE",
    subType: "ACTION",
    mode: "PVC",
    description: "",
    howToPlay: [],
    image: "",
    pointSystem: "FIXED",
    fixedPoints: 100,
    maxPoints: 1000,
    durationSeconds: undefined,
    requiresMatchResult: false
  })

  // Populate form with initial data in edit mode (backend may return category; form uses subType)
  useEffect(() => {
    if (mode === "edit" && initialData) {
      const subType = initialData.subType ?? initialData.category ?? "ACTION"
      setFormData({
        name: initialData.name || "",
        type: (initialData.type as "FINITE" | "INFINITE") || "FINITE",
        subType: subType as "STRATEGY" | "PUZZLE" | "ACTION" | "SPORT" | "RACING" | "ARCADE" | "CASUAL",
        mode: (initialData.mode as "PVC" | "PVP") || "PVC",
        description: initialData.description || "",
        howToPlay: Array.isArray(initialData.howToPlay) ? initialData.howToPlay : [],
        image: initialData.image || "",
        pointSystem: (initialData.pointSystem as "FIXED" | "INFINITE") || "FIXED",
        fixedPoints: initialData.fixedPoints,
        pointsPerItem: initialData.pointsPerItem,
        maxPoints: initialData.maxPoints || 1000,
        durationSeconds: initialData.durationSeconds,
        requiresMatchResult: initialData.requiresMatchResult || false
      })
      
      if (Array.isArray(initialData.howToPlay) && initialData.howToPlay.length > 0) {
        setHowToPlaySteps(initialData.howToPlay)
      }

      // Set existing image as preview
      if (initialData.image) {
        setThumbnailPreview(initialData.image)
      }
    }
  }, [mode, initialData])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) {
      setThumbnailFile(null)
      setThumbnailPreview("")
      return
    }

    // Validate file type
    const validTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif']
    if (!validTypes.includes(file.type)) {
      toast.error("Invalid file type. Please upload PNG, JPG, JPEG, WEBP, or GIF")
      e.target.value = ''
      return
    }

    // Validate file size (24KB - 10MB)
    const minSize = 24 * 1024 // 24KB
    const maxSize = 10 * 1024 * 1024 // 10MB
    if (file.size < minSize || file.size > maxSize) {
      toast.error(`File size must be between 24KB and 10MB. Current: ${(file.size / 1024).toFixed(2)}KB`)
      e.target.value = ''
      return
    }

    setThumbnailFile(file)

    // Create preview
    const reader = new FileReader()
    reader.onloadend = () => {
      setThumbnailPreview(reader.result as string)
    }
    reader.readAsDataURL(file)
  }

  const removeThumbnail = () => {
    setThumbnailFile(null)
    setThumbnailPreview("")
    // Reset file input
    const fileInput = document.getElementById('thumbnail') as HTMLInputElement
    if (fileInput) {
      fileInput.value = ''
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    
    if (type === 'number') {
      setFormData(prev => ({ ...prev, [name]: Number(value) || 0 }))
    } else if (type === 'checkbox') {
      setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }))
    } else {
      // If point system is changed to FIXED, auto-check requiresMatchResult
      if (name === 'pointSystem' && value === 'FIXED') {
        setFormData(prev => ({ ...prev, [name]: value, requiresMatchResult: true }))
      } else {
        setFormData(prev => ({ ...prev, [name]: value }))
      }
    }
  }

  const addHowToPlayStep = () => {
    setHowToPlaySteps([...howToPlaySteps, ''])
  }

  const updateHowToPlayStep = (index: number, value: string) => {
    const newSteps = [...howToPlaySteps]
    newSteps[index] = value
    setHowToPlaySteps(newSteps)
  }

  const removeHowToPlayStep = (index: number) => {
    setHowToPlaySteps(howToPlaySteps.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!formData.name.trim()) {
      toast.error("Game name is required")
      return
    }
    
    if (!formData.description.trim()) {
      toast.error("Description is required")
      return
    }

    const validSteps = howToPlaySteps.filter(step => step.trim() !== '')
    if (validSteps.length === 0) {
      toast.error("At least one 'How to Play' step is required")
      return
    }

    if (formData.pointSystem === 'FIXED' && (!formData.fixedPoints || formData.fixedPoints <= 0)) {
      toast.error("Fixed points must be greater than 0")
      return
    }

    if (formData.pointSystem === 'INFINITE' && (!formData.pointsPerItem || formData.pointsPerItem <= 0)) {
      toast.error("Points per item must be greater than 0")
      return
    }

    // Validate thumbnail for create mode
    if (mode === 'create' && !thumbnailFile) {
      toast.error("Thumbnail image is required for creating a game")
      return
    }

    setIsSubmitting(true)
    
    try {
      const payload: CreateGameDto = {
        ...formData,
        howToPlay: validSteps
      }

      let result
      if (mode === 'edit' && gameId) {
        result = await updateGameWithFile(gameId, payload, thumbnailFile || undefined)
      } else {
        // Create mode - thumbnail is required
        result = await createGameWithFile(payload, thumbnailFile!)
      }
      
      if (result.success || result.data) {
        toast.success(mode === 'edit' ? "Game updated successfully!" : "Game created successfully!")
        
        if (onSuccess) {
          onSuccess()
        }
        
        // Reset form only in create mode
        if (mode === 'create') {
          setFormData({
            name: "",
            type: "FINITE",
            subType: "ACTION",
            mode: "PVC",
            description: "",
            howToPlay: [],
            image: "",
            pointSystem: "FIXED",
            fixedPoints: 100,
            maxPoints: 1000,
            durationSeconds: undefined,
            requiresMatchResult: false
          })
          setHowToPlaySteps([''])
          setThumbnailFile(null)
          setThumbnailPreview("")
          // Reset file input
          const fileInput = document.getElementById('thumbnail') as HTMLInputElement
          if (fileInput) {
            fileInput.value = ''
          }
        }
      } else {
        toast.error(mode === 'edit' ? "Failed to update game" : "Failed to create game")
      }
    } catch (error: any) {
      console.error(mode === 'edit' ? 'Game update error:' : 'Game creation error:', error)
      toast.error(error.message || (mode === 'edit' ? "Failed to update game" : "Failed to create game"))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium mb-2">
              Game Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="e.g., Chess Master"
            />
          </div>

          <div>
            <label htmlFor="description" className="block text-sm font-medium mb-2">
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={3}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter game description"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="type" className="block text-sm font-medium mb-2">
                Main Category <span className="text-red-500">*</span>
              </label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORY_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="subType" className="block text-sm font-medium mb-2">
                Sub Category <span className="text-red-500">*</span>
              </label>
              <select
                id="subType"
                name="subType"
                value={formData.subType}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {CATEGORY_SUBTYPES.map((subType) => (
                  <option key={subType} value={subType}>
                    {subType}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="thumbnail" className="block text-sm font-medium mb-2">
                Thumbnail Image {mode === 'create' && <span className="text-red-500">*</span>}
              </label>
              <input
                type="file"
                id="thumbnail"
                name="thumbnail"
                accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                onChange={handleFileChange}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              />
              <p className="text-xs text-muted-foreground mt-1">
                PNG, JPG, WEBP, or GIF (24KB - 10MB). Will be converted to WEBP.
                {mode === 'edit' && ' Leave empty to keep existing image.'}
              </p>
              
              {thumbnailPreview && (
                <div className="mt-3 relative inline-block">
                  <img 
                    src={thumbnailPreview} 
                    alt="Thumbnail preview" 
                    className="h-32 w-32 object-cover rounded-lg border border-border"
                  />
                  <button
                    type="button"
                    onClick={removeThumbnail}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition text-sm"
                    title="Remove thumbnail"
                  >
                    ×
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Game Configuration */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Game Configuration</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="mode" className="block text-sm font-medium mb-2">
              Mode <span className="text-red-500">*</span>
            </label>
            <select
              id="mode"
              name="mode"
              value={formData.mode}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {GAME_MODES.map((mode) => (
                <option key={mode} value={mode}>{mode}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="durationSeconds" className="block text-sm font-medium mb-2">
              Duration (seconds)
            </label>
            <input
              type="number"
              id="durationSeconds"
              name="durationSeconds"
              value={formData.durationSeconds || ""}
              onChange={handleChange}
              min="1"
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Optional - leave empty for unlimited"
            />
            {formData.durationSeconds && (
              <p className="text-xs text-gray-500 mt-1">
                ≈ {Math.floor(formData.durationSeconds / 60)}m {formData.durationSeconds % 60}s
                {formData.durationSeconds >= 3600 && ` (${Math.floor(formData.durationSeconds / 3600)}h ${Math.floor((formData.durationSeconds % 3600) / 60)}m)`}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="pointSystem" className="block text-sm font-medium mb-2">
              Point System <span className="text-red-500">*</span>
            </label>
            <select
              id="pointSystem"
              name="pointSystem"
              value={formData.pointSystem}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {POINT_SYSTEMS.map((ps) => (
                <option key={ps} value={ps}>{ps}</option>
              ))}
            </select>
          </div>

          {formData.pointSystem === 'FIXED' && (
            <div>
              <label htmlFor="fixedPoints" className="block text-sm font-medium mb-2">
                Fixed Points <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="fixedPoints"
                name="fixedPoints"
                value={formData.fixedPoints || ''}
                onChange={handleChange}
                required
                min="1"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          {formData.pointSystem === 'INFINITE' && (
            <div>
              <label htmlFor="pointsPerItem" className="block text-sm font-medium mb-2">
                Points Per Item <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                id="pointsPerItem"
                name="pointsPerItem"
                value={formData.pointsPerItem || ''}
                onChange={handleChange}
                required
                min="1"
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          )}

          <div>
            <label htmlFor="maxPoints" className="block text-sm font-medium mb-2">
              Max Points <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="maxPoints"
              name="maxPoints"
              value={formData.maxPoints}
              onChange={handleChange}
              required
              min="1"
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="requiresMatchResult"
              name="requiresMatchResult"
              checked={formData.requiresMatchResult}
              onChange={handleChange}
              disabled={formData.pointSystem === 'FIXED'}
              className="mr-2 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <label htmlFor="requiresMatchResult" className="text-sm font-medium">
              Requires Match Result (WIN/LOSS/DRAW)
              {formData.pointSystem === 'FIXED' && (
                <span className="ml-2 text-xs text-blue-600">(Required for FIXED point system)</span>
              )}
            </label>
          </div>
        </div>
      </div>

      {/* How to Play */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">How to Play</h3>
        <div className="space-y-3">
          {howToPlaySteps.map((step, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                value={step}
                onChange={(e) => updateHowToPlayStep(index, e.target.value)}
                placeholder={`Step ${index + 1}`}
                className="flex-1 px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => removeHowToPlayStep(index)}
                disabled={howToPlaySteps.length === 1}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Remove
              </button>
            </div>
          ))}
          <button
            type="button"
            onClick={addHowToPlayStep}
            className="w-full px-4 py-2 border border-border rounded-lg hover:bg-muted transition text-sm font-medium"
          >
            + Add Step
          </button>
        </div>
      </div>

      {/* Form Actions */}
      <div className="flex justify-end gap-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="px-6 py-2 border border-border rounded-lg hover:bg-muted transition disabled:opacity-50"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting 
            ? (mode === 'edit' ? "Updating..." : "Creating...") 
            : (mode === 'edit' ? "Update Game" : "Create Game")
          }
        </button>
      </div>
    </form>
  )
}
