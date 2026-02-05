"use client"

import { useState, useEffect } from "react"
import { 
  createQuest,
  updateQuest,
  getSubcategories,
  getGames,
  QuestFormData, 
  QuestSubcategory,
  QuestCategory,
  VerificationType,
  QuestRequirementDto,
  SocialPlatformConfigDto,
  ActionType,
  ProofType,
  Game
} from "@/lib/quest-api"
import { toast } from "sonner"

const QUEST_CATEGORIES: QuestCategory[] = ["QUEGA", "PARTNER", "UGQ", "DYNAMIC"]
const VERIFICATION_TYPES: VerificationType[] = ["AUTO", "MANUAL"]
const ACTION_TYPES: ActionType[] = ["PLAY_GAME", "JOIN_SOCIAL", "SUBMIT_PROOF", "WATCH_VIDEO", "ONCHAIN_ACTION"]
const PROOF_TYPES: ProofType[] = ["GAME_EVENT", "SOCIAL_MEMBERSHIP", "MANUAL_REVIEW", "SCREENSHOT", "TRANSACTION_HASH", "VIDEO_COMPLETION"]

interface CreateQuestFormV2Props {
  mode?: 'create' | 'edit'
  questId?: string
  initialData?: any
  onSuccess?: () => void
  onCancel?: () => void
}

export default function CreateQuestFormV2({
  mode = 'create',
  questId,
  initialData,
  onSuccess,
  onCancel,
}: CreateQuestFormV2Props) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [subcategories, setSubcategories] = useState<QuestSubcategory[]>([])
  const [loadingSubcategories, setLoadingSubcategories] = useState(true)
  const [games, setGames] = useState<Game[]>([])
  const [loadingGames, setLoadingGames] = useState(true)
  
  const [formData, setFormData] = useState<QuestFormData>({
    title: "",
    description: "",
    mainCategory: "QUEGA",
    subcategoryId: "",
    launchAt: "",
    expiresAt: "",
    priority: 5,
    isFeatured: false,
    reward: {
      tokens: 0,
    },
    requirements: [],
    verification: {
      method: "MANUAL",
      platforms: []
    },
    scheduled: false,
  })

  // Fetch subcategories and games on mount
  useEffect(() => {
    const fetchSubcategories = async () => {
      try {
        const response = await getSubcategories()
        if (response.success && response.data) {
          setSubcategories(response.data)
          // Auto-select first subcategory if available (only in create mode)
          if (mode === 'create' && response.data.length > 0) {
            setFormData(prev => ({ ...prev, subcategoryId: response.data[0].id }))
          }
        }
      } catch (error: any) {
        console.error('Failed to fetch subcategories:', error)
        toast.error('Failed to load subcategories')
      } finally {
        setLoadingSubcategories(false)
      }
    }

    const fetchGames = async () => {
      try {
        const response = await getGames()
        if (response.success && response.data) {
          setGames(response.data)
        }
      } catch (error: any) {
        console.error('Failed to fetch games:', error)
        toast.error('Failed to load games')
      } finally {
        setLoadingGames(false)
      }
    }
    
    fetchSubcategories()
    fetchGames()
  }, [mode])

  // Populate form with initial data in edit mode
  useEffect(() => {
    if (mode === 'edit' && initialData) {
      setFormData({
        title: initialData.title || "",
        description: initialData.description || "",
        mainCategory: initialData.category || "QUEGA",
        subcategoryId: initialData.subcategory?.id || initialData.subcategoryId || "",
        launchAt: initialData.launchAt ? new Date(initialData.launchAt).toISOString().slice(0, 16) : "",
        expiresAt: initialData.expiresAt ? new Date(initialData.expiresAt).toISOString().slice(0, 16) : "",
        priority: initialData.priority || 5,
        isFeatured: initialData.isFeatured || false,
        reward: {
          tokens: initialData.rewardPool?.tokenReward || 0,
        },
        requirements: initialData.requirements || [],
        verification: {
          method: initialData.verification?.method || "MANUAL",
          platforms: initialData.verification?.platforms || []
        }
      })
    }
  }, [mode, initialData])

  // Auto-set verification to AUTO when subcategory is GAME
  useEffect(() => {
    const selectedSubcategory = subcategories.find(s => s.id === formData.subcategoryId)
    if (selectedSubcategory?.name === 'GAME') {
      setFormData(prev => ({
        ...prev,
        verification: {
          ...prev.verification!,
          method: 'AUTO'
        }
      }))
    }
  }, [formData.subcategoryId, subcategories])

  // Helper function to check if selected subcategory is GAME
  const isGameSubcategory = (): boolean => {
    const selectedSubcategory = subcategories.find(s => s.id === formData.subcategoryId)
    return selectedSubcategory?.name === 'GAME'
  }

  // Check if a field should be disabled based on quest status and lifecycle rules
  const isFieldDisabled = (fieldName: string): boolean => {
    if (mode === 'create') return false
    
    const status = initialData?.status
    if (!status) return false
    
    // DRAFT / SCHEDULED: All fields editable
    if (status === 'DRAFT' || status === 'SCHEDULED') return false
    
    // LIVE: Only priority, isFeatured, and expiresAt (extend only)
    if (status === 'LIVE') {
      return !['priority', 'isFeatured', 'expiresAt'].includes(fieldName)
    }
    
    // PAUSED/EXPIRED: Only expiresAt (extend only)
    if (status === 'PAUSED' || status === 'EXPIRED') {
      return fieldName !== 'expiresAt'
    }
    
    // ARCHIVED: All fields disabled
    if (status === 'ARCHIVED') return true
    
    return false
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value, type } = e.target
    
    if (name === "priority" || name === "tokens") {
      const numValue = Number(value) || 0
      if (name === "tokens") {
        setFormData(prev => ({
          ...prev,
          reward: { ...prev.reward, tokens: numValue }
        }))
      } else {
        setFormData(prev => ({ ...prev, [name]: numValue }))
      }
    } else if (name === "isFeatured") {
      setFormData(prev => ({ 
        ...prev, 
        isFeatured: (e.target as HTMLInputElement).checked 
      }))
    } else if (name === "minLevel") {
      const numValue = Number(value) || undefined
      setFormData(prev => ({
        ...prev,
        restriction: { minLevel: numValue }
      }))
    } else if (name === "totalAllocated") {
      const numValue = Number(value) || 0
      setFormData(prev => ({
        ...prev,
        rewardPool: { totalAllocated: numValue }
      }))
    } else {
      setFormData(prev => ({ ...prev, [name]: value }))
    }
  }

  const addRequirement = () => {
    const newReq: QuestRequirementDto = {
      title: "",
      action: "PLAY_GAME",
      proofType: "GAME_HISTORY",
      gameType: "",
      targetValue: 1,
      comparator: ">="
    }
    
    setFormData(prev => ({
      ...prev,
      requirements: [...prev.requirements, newReq]
    }))
  }

  const updateRequirement = (index: number, field: keyof QuestRequirementDto, value: any) => {
    setFormData(prev => {
      const newRequirements = [...prev.requirements]
      newRequirements[index] = {
        ...newRequirements[index],
        [field]: value
      }
      return { ...prev, requirements: newRequirements }
    })
  }

  const removeRequirement = (index: number) => {
    setFormData(prev => ({
      ...prev,
      requirements: prev.requirements.filter((_, i) => i !== index)
    }))
  }

  const toggleSocialPlatform = (platform: string, enabled: boolean) => {
    setFormData(prev => {
      const currentPlatforms = prev.verification?.platforms || []
      
      if (enabled) {
        // Add platform with default config
        const newPlatform: SocialPlatformConfigDto = {
          platform: platform,
          config: platform === "DISCORD" 
            ? { guildId: "", botToken: "", inviteLink: "" }
            : platform === "TELEGRAM"
            ? { channelId: "", botToken: "", inviteLink: "" }
            : { accountId: "", bearerToken: "", profileUrl: "" }
        }
        
        return {
          ...prev,
          verification: {
            ...prev.verification!,
            method: "AUTO",
            platforms: [...currentPlatforms, newPlatform]
          }
        }
      } else {
        // Remove platform
        return {
          ...prev,
          verification: {
            ...prev.verification!,
            platforms: currentPlatforms.filter(p => p.platform !== platform)
          }
        }
      }
    })
  }

  const updatePlatformConfig = (platform: string, field: string, value: string) => {
    setFormData(prev => {
      const platforms = (prev.verification?.platforms || []).map(p => {
        if (p.platform === platform) {
          return {
            ...p,
            config: { ...p.config, [field]: value }
          }
        }
        return p
      })
      
      return {
        ...prev,
        verification: {
          ...prev.verification!,
          platforms
        }
      }
    })
  }

  const getPlatformConfig = (platform: string) => {
    return formData.verification?.platforms?.find(p => p.platform === platform)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!formData.title.trim()) {
      toast.error("Title is required")
      return
    }
    
    if (!formData.description.trim()) {
      toast.error("Description is required")
      return
    }
    
    if (!formData.subcategoryId) {
      toast.error("Subcategory is required")
      return
    }
    
    if (!formData.launchAt) {
      toast.error("Launch date is required")
      return
    }
    
    if (!formData.expiresAt) {
      toast.error("Expiration date is required")
      return
    }
    
    const launchDate = new Date(formData.launchAt)
    const expiryDate = new Date(formData.expiresAt)
    
    if (expiryDate <= launchDate) {
      toast.error("Expiration date must be after launch date")
      return
    }
    
    // In edit mode, validate expiresAt extension for LIVE/PAUSED/EXPIRED quests
    if (mode === 'edit' && initialData?.expiresAt) {
      const currentExpiry = new Date(initialData.expiresAt)
      if (expiryDate < currentExpiry) {
        toast.error("Expiration date can only be extended (must be later than current date)")
        return
      }
    }
    
    if (formData.requirements.length === 0) {
      toast.error("At least one requirement is needed")
      return
    }
    
    // Validate requirements
    for (let i = 0; i < formData.requirements.length; i++) {
      const req = formData.requirements[i]
      if (!req.title.trim()) {
        toast.error(`Requirement ${i + 1}: Title is required`)
        return
      }
      if (!req.action.trim()) {
        toast.error(`Requirement ${i + 1}: Action is required`)
        return
      }
      if (!req.proofType.trim()) {
        toast.error(`Requirement ${i + 1}: Proof type is required`)
        return
      }
    }
    
    // Validate social platforms if AUTO verification
    if (formData.verification?.method === "AUTO" && formData.verification.platforms) {
      for (const platform of formData.verification.platforms) {
        if (platform.platform === "DISCORD") {
          if (!platform.config.guildId || !platform.config.botToken || !platform.config.inviteLink) {
            toast.error("Discord: All fields are required (Guild ID, Bot Token, Invite Link)")
            return
          }
        } else if (platform.platform === "TELEGRAM") {
          if (!platform.config.channelId || !platform.config.botToken || !platform.config.inviteLink) {
            toast.error("Telegram: All fields are required (Channel ID, Bot Token, Invite Link)")
            return
          }
        } else if (platform.platform === "TWITTER") {
          if (!platform.config.accountId || !platform.config.bearerToken || !platform.config.profileUrl) {
            toast.error("Twitter: All fields are required (Account ID, Bearer Token, Profile URL)")
            return
          }
        } else if (platform.platform === "INSTAGRAM") {
          if (!platform.config.targetUsername || !platform.config.profileUrl || !platform.config.requiredAction) {
            toast.error("Instagram: All fields are required (Target Username, Profile URL, Required Action)")
            return
          }
        }
      }
    }

    setIsSubmitting(true)
    
    try {
      const payload: QuestFormData = {
        ...formData,
        title: formData.title.trim(),
        description: formData.description.trim(),
        launchAt: new Date(formData.launchAt).toISOString(),
        expiresAt: new Date(formData.expiresAt).toISOString(),
        bannerImage: formData.bannerImage?.trim() || undefined,
        deeplink: formData.deeplink?.trim() || undefined,
        scheduled: mode === 'create' ? formData.scheduled : undefined,
      }

      let result
      if (mode === 'edit' && questId) {
        // In edit mode, only send changed fields based on what's editable
        const status = initialData?.status
        const editPayload: Partial<QuestFormData> = {}
        
        if (status === 'DRAFT' || status === 'SCHEDULED') {
          // All fields can be edited
          Object.assign(editPayload, payload)
        } else if (status === 'LIVE') {
          // Only priority, isFeatured, and expiresAt
          editPayload.priority = payload.priority
          editPayload.isFeatured = payload.isFeatured
          editPayload.expiresAt = payload.expiresAt
        } else if (status === 'PAUSED' || status === 'EXPIRED') {
          // Only expiresAt
          editPayload.expiresAt = payload.expiresAt
        }
        
        result = await updateQuest(questId, editPayload)
      } else {
        result = await createQuest(payload)
      }
      
      if (result.success) {
        toast.success(mode === 'edit' ? "Quest updated successfully!" : "Quest created successfully!")
        
        if (onSuccess) {
          onSuccess()
        }
        
        // Reset form only in create mode
        if (mode === 'create') {
          setFormData({
            title: "",
            description: "",
            mainCategory: "QUEGA",
            subcategoryId: subcategories[0]?.id || "",
            launchAt: "",
            expiresAt: "",
            priority: 5,
            isFeatured: false,
            reward: { tokens: 0 },
            requirements: [],
            verification: {
              method: "MANUAL",
              platforms: []
            },
            scheduled: false,
          })
        }
      } else {
        toast.error(mode === 'edit' ? "Failed to update quest" : "Failed to create quest")
      }
    } catch (error: any) {
      console.error(mode === 'edit' ? 'Quest update error:' : 'Quest creation error:', error)
      toast.error(error.message || (mode === 'edit' ? "Failed to update quest" : "Failed to create quest"))
    } finally {
      setIsSubmitting(false)
    }
  }

  // Get minimum date for date inputs (current time)
  const getMinDate = () => {
    const now = new Date()
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset())
    return now.toISOString().slice(0, 16)
  }

  if (loadingSubcategories) {
    return <div className="p-6 text-center">Loading quest form...</div>
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Basic Information</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-2">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="title"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              maxLength={120}
              disabled={isFieldDisabled('title')}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="Enter quest title"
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
              rows={4}
              disabled={isFieldDisabled('description')}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              placeholder="Enter quest description"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label htmlFor="mainCategory" className="block text-sm font-medium mb-2">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="mainCategory"
                name="mainCategory"
                value={formData.mainCategory}
                onChange={handleChange}
                required
                disabled={isFieldDisabled('mainCategory')}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {QUEST_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="subcategoryId" className="block text-sm font-medium mb-2">
                Subcategory <span className="text-red-500">*</span>
              </label>
              <select
                id="subcategoryId"
                name="subcategoryId"
                value={formData.subcategoryId}
                onChange={handleChange}
                required
                disabled={isFieldDisabled('subcategoryId')}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <option value="">Select subcategory</option>
                {subcategories.map((sub) => (
                  <option key={sub.id} value={sub.id}>
                    {sub.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Timing & Priority */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Timing & Priority</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="launchAt" className="block text-sm font-medium mb-2">
              Launch Date & Time <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="datetime-local"
                id="launchAt"
                name="launchAt"
                value={formData.launchAt}
                onChange={handleChange}
                required
                min={getMinDate()}
                disabled={isFieldDisabled('launchAt')}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                📅
              </div>
            </div>
            {mode === 'create' && (
              <div className="md:col-span-2 flex items-center gap-2 mt-2">
                <input
                  type="checkbox"
                  id="scheduled"
                  name="scheduled"
                  checked={!!formData.scheduled}
                  onChange={(e) => setFormData((prev) => ({ ...prev, scheduled: e.target.checked }))}
                  className="rounded border-border"
                />
                <label htmlFor="scheduled" className="text-sm font-medium">
                  Schedule for launch (quest will go live automatically at the launch time above)
                </label>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="expiresAt" className="block text-sm font-medium mb-2">
              Expiration Date & Time <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <input
                type="datetime-local"
                id="expiresAt"
                name="expiresAt"
                value={formData.expiresAt}
                onChange={handleChange}
                required
                min={getMinDate()}
                className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-muted-foreground">
                📅
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="priority" className="block text-sm font-medium mb-2">
              Priority (0-10) <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="priority"
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              required
              min="0"
              max="10"
              disabled={isFieldDisabled('priority')}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <p className="text-xs text-muted-foreground mt-1">Higher number = higher priority</p>
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isFeatured"
              name="isFeatured"
              checked={formData.isFeatured}
              onChange={handleChange}
              disabled={isFieldDisabled('isFeatured')}
              className="mr-2 rounded disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <label htmlFor="isFeatured" className="text-sm font-medium">
              Featured Quest
            </label>
          </div>
        </div>
      </div>

      {/* Rewards */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Rewards</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="tokens" className="block text-sm font-medium mb-2">
              Tokens <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              id="tokens"
              name="tokens"
              value={formData.reward.tokens}
              onChange={handleChange}
              required
              min="0"
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label htmlFor="totalAllocated" className="block text-sm font-medium mb-2">
              Reward Pool (Optional)
            </label>
            <input
              type="number"
              id="totalAllocated"
              name="totalAllocated"
              value={formData.rewardPool?.totalAllocated || 0}
              onChange={handleChange}
              min="0"
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Total tokens for reward pool"
            />
          </div>
        </div>
      </div>

      {/* Quest Requirements */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Quest Requirements</h3>
        <div className="space-y-4">
          {formData.requirements.map((req, index) => (
            <div key={index} className="border border-border rounded-lg p-4 space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="font-medium">Requirement {index + 1}</h4>
                <button
                  type="button"
                  onClick={() => removeRequirement(index)}
                  className="text-red-500 hover:text-red-700 text-sm"
                >
                  Remove
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium mb-2">
                    Title <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={req.title}
                    onChange={(e) => updateRequirement(index, 'title', e.target.value)}
                    required
                    maxLength={100}
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="e.g., Play 5 games"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Action <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={req.action}
                    onChange={(e) => updateRequirement(index, 'action', e.target.value)}
                    required
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select action type</option>
                    {ACTION_TYPES.map((actionType) => (
                      <option key={actionType} value={actionType}>
                        {actionType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">
                    Proof Type <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={req.proofType}
                    onChange={(e) => updateRequirement(index, 'proofType', e.target.value)}
                    required
                    className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select proof type</option>
                    {PROOF_TYPES.map((proofType) => (
                      <option key={proofType} value={proofType}>
                        {proofType.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                      </option>
                    ))}
                  </select>
                </div>

                {req.action === "PLAY_GAME" && (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Game <span className="text-red-500">*</span>
                      </label>
                      {loadingGames ? (
                        <div className="w-full px-4 py-2 bg-background border border-border rounded-lg text-muted-foreground">
                          Loading games...
                        </div>
                      ) : games.length === 0 ? (
                        <div className="space-y-2">
                          <input
                            type="text"
                            value={req.gameType || ""}
                            onChange={(e) => updateRequirement(index, 'gameType', e.target.value)}
                            required
                            className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="Enter game name (e.g., Chess Master)"
                          />
                          <p className="text-xs text-yellow-600">
                            ⚠️ No games found in database. Please add games via admin panel or enter game name manually.
                          </p>
                        </div>
                      ) : (
                        <select
                          value={req.gameType || ""}
                          onChange={(e) => updateRequirement(index, 'gameType', e.target.value)}
                          required
                          className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          <option value="">Select a game</option>
                          {games.map((game) => (
                            <option key={game.id} value={game.name}>
                              {game.name}
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Target Value
                      </label>
                      <input
                        type="number"
                        value={req.targetValue || 1}
                        onChange={(e) => updateRequirement(index, 'targetValue', Number(e.target.value))}
                        min="0"
                        className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium mb-2">
                        Comparator
                      </label>
                      <select
                        value={req.comparator || ">="}
                        onChange={(e) => updateRequirement(index, 'comparator', e.target.value)}
                        className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value=">=">&gt;=</option>
                        <option value=">">&gt;</option>
                        <option value="==">=</option>
                        <option value="<=">&lt;=</option>
                        <option value="<">&lt;</option>
                      </select>
                    </div>
                  </>
                )}
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addRequirement}
            disabled={isFieldDisabled('requirements')}
            className="w-full px-4 py-2 border border-border rounded-lg hover:bg-muted transition text-sm font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            + Add Requirement
          </button>

          {formData.requirements.length === 0 && (
            <p className="text-sm text-muted-foreground">
              No requirements added. Click "Add Requirement" to add quest requirements.
            </p>
          )}
        </div>
      </div>

      {/* Verification Settings */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Verification Settings</h3>
        
        <div className="mb-4">
          <label htmlFor="verificationType" className="block text-sm font-medium mb-2">
            Verification Method <span className="text-red-500">*</span>
          </label>
          <select
            id="verificationType"
            value={formData.verification?.method || "MANUAL"}
            onChange={(e) => setFormData(prev => ({
              ...prev,
              verification: {
                ...prev.verification!,
                method: e.target.value as VerificationType
              }
            }))}
            required
            disabled={isFieldDisabled('verification') || isGameSubcategory()}
            className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {VERIFICATION_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground mt-1">
            {isGameSubcategory() 
              ? "🎮 GAME quests use AUTO verification (automatically verified when game completes)"
              : "AUTO: Automatically verified via platform APIs | MANUAL: Requires admin approval"
            }
          </p>
        </div>

        {/* Info box for GAME quests with AUTO verification */}
        {isGameSubcategory() && formData.verification?.method === "AUTO" && (
          <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg p-4">
            <div className="flex items-start gap-3">
              <span className="text-2xl">ℹ️</span>
              <div>
                <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                  How GAME Quest Verification Works
                </h4>
                <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
                  <li>✅ Quest progress is <strong>automatically tracked</strong> when users play games</li>
                  <li>✅ Requirements are <strong>verified in real-time</strong> through the game system</li>
                  <li>✅ Rewards are <strong>instantly distributed</strong> when quest completes</li>
                  <li>✅ No manual verification or social platform setup needed</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {/* Social Platform Configuration (only for AUTO verification AND not GAME subcategory) */}
        {formData.verification?.method === "AUTO" && !isGameSubcategory() && (
          <div className="space-y-4 mt-6">
            <h4 className="font-medium">Social Platforms</h4>
            
            {/* Discord */}
            <div className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h5 className="font-medium flex items-center gap-2">
                  <span className="text-xl">💬</span> Discord
                </h5>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!!getPlatformConfig("DISCORD")}
                    onChange={(e) => toggleSocialPlatform("DISCORD", e.target.checked)}
                    className="rounded"
                  />
                  Enable
                </label>
              </div>

              {getPlatformConfig("DISCORD") && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Guild ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={getPlatformConfig("DISCORD")?.config.guildId || ""}
                      onChange={(e) => updatePlatformConfig("DISCORD", "guildId", e.target.value)}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="123456789012345678"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Bot Token <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      value={getPlatformConfig("DISCORD")?.config.botToken || ""}
                      onChange={(e) => updatePlatformConfig("DISCORD", "botToken", e.target.value)}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Your bot token"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Invite Link <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="url"
                      value={getPlatformConfig("DISCORD")?.config.inviteLink || ""}
                      onChange={(e) => updatePlatformConfig("DISCORD", "inviteLink", e.target.value)}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="https://discord.gg/abc123"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Telegram */}
            <div className="border border-border rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h5 className="font-medium flex items-center gap-2">
                  <span className="text-xl">✈️</span> Telegram
                </h5>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!!getPlatformConfig("TELEGRAM")}
                    onChange={(e) => toggleSocialPlatform("TELEGRAM", e.target.checked)}
                    className="rounded"
                  />
                  Enable
                </label>
              </div>

              {getPlatformConfig("TELEGRAM") && (
                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Channel ID <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={getPlatformConfig("TELEGRAM")?.config.channelId || ""}
                      onChange={(e) => updatePlatformConfig("TELEGRAM", "channelId", e.target.value)}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="@channel or -1001234567890"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Bot Token <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="password"
                      value={getPlatformConfig("TELEGRAM")?.config.botToken || ""}
                      onChange={(e) => updatePlatformConfig("TELEGRAM", "botToken", e.target.value)}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Invite Link <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="url"
                      value={getPlatformConfig("TELEGRAM")?.config.inviteLink || ""}
                      onChange={(e) => updatePlatformConfig("TELEGRAM", "inviteLink", e.target.value)}
                      className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="https://t.me/yourchannel"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Twitter Coming Soon */}
            <div className="border border-border rounded-lg p-4 opacity-60">
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium flex items-center gap-2">
                  <span className="text-xl">🐦</span> Twitter
                </h5>
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Coming soon</span>
              </div>
              <p className="text-sm text-muted-foreground">Twitter verification will be added later.</p>
            </div>

            {/* Instagram Coming Soon */}
            <div className="border border-border rounded-lg p-4 opacity-60">
              <div className="flex items-center justify-between mb-2">
                <h5 className="font-medium flex items-center gap-2">
                  <span className="text-xl">📷</span> Instagram
                </h5>
                <span className="text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded">Coming soon</span>
              </div>
              <p className="text-sm text-muted-foreground">Instagram verification will be added later.</p>
            </div>
          </div>
        )}
      </div>

      {/* Access Restrictions */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Access Restrictions (Optional)</h3>
        <div>
          <label htmlFor="minLevel" className="block text-sm font-medium mb-2">
            Minimum Level
          </label>
          <input
            type="number"
            id="minLevel"
            name="minLevel"
            value={formData.restriction?.minLevel || ""}
            onChange={handleChange}
            min="1"
            className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Leave empty for no restriction"
          />
        </div>
      </div>

      {/* Additional Fields */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h3 className="text-lg font-semibold mb-4">Additional Fields (Optional)</h3>
        <div className="space-y-4">
          <div>
            <label htmlFor="bannerImage" className="block text-sm font-medium mb-2">
              Banner Image URL
            </label>
            <input
              type="url"
              id="bannerImage"
              name="bannerImage"
              value={formData.bannerImage || ""}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://example.com/banner.jpg"
            />
          </div>

          <div>
            <label htmlFor="deeplink" className="block text-sm font-medium mb-2">
              Deeplink URL
            </label>
            <input
              type="url"
              id="deeplink"
              name="deeplink"
              value={formData.deeplink || ""}
              onChange={handleChange}
              className="w-full px-4 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://partner.link"
            />
          </div>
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
            : (mode === 'edit' ? "Update Quest" : "Create Quest")
          }
        </button>
      </div>
    </form>
  )
}
