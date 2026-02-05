"use client"

import { useState } from "react"
import {
  createSocialQuestCommunity,
  updateSocialQuestCommunity,
  SocialQuestFormData,
  PlatformConfig,
} from "@/lib/social-quest-api"
import { toast } from "sonner"

const PLATFORMS = ["discord", "telegram", "twitter", "instagram", "reddit"] as const

interface CreateSocialQuestFormProps {
  onSuccess?: () => void
  onCancel?: () => void
  initialData?: SocialQuestFormData
}

export default function CreateSocialQuestForm({
  onSuccess,
  onCancel,
  initialData,
}: CreateSocialQuestFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [formData, setFormData] = useState<SocialQuestFormData>({
    name: initialData?.name || "",
    description: initialData?.description || "",
    platforms: initialData?.platforms || [],
    reward: initialData?.reward || { tokens: 0, xp: 0 },
    verificationRules: initialData?.verificationRules || { requireAll: true },
    inviteLink: initialData?.inviteLink || "",
    companyName: initialData?.companyName || "",
    partnerId: initialData?.partnerId || null,
    isActive: initialData?.isActive !== undefined ? initialData.isActive : true,
    metadata: initialData?.metadata || {},
  })

  const [selectedPlatform, setSelectedPlatform] = useState<string>("discord")

  // Add a new platform to the form
  const addPlatform = () => {
    const newPlatform: PlatformConfig = {
      platform: selectedPlatform as PlatformConfig["platform"],
      config: {},
      isActive: true,
      isRequired: true,
      verificationMethod: "api_check",
    }
    setFormData((prev) => ({
      ...prev,
      platforms: [...prev.platforms, newPlatform],
    }))
  }

  // Remove a platform from the form
  const removePlatform = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      platforms: prev.platforms.filter((_, i) => i !== index),
    }))
  }

  // Update platform config
  const updatePlatformConfig = (
    index: number,
    field: keyof PlatformConfig | "config",
    value: any
  ) => {
    setFormData((prev) => {
      const updatedPlatforms = [...prev.platforms]
      if (field === "config") {
        updatedPlatforms[index] = {
          ...updatedPlatforms[index],
          config: { ...updatedPlatforms[index].config, ...value },
        }
      } else {
        updatedPlatforms[index] = {
          ...updatedPlatforms[index],
          [field]: value,
        }
      }
      return { ...prev, platforms: updatedPlatforms }
    })
  }

  // Get platform-specific input fields
  const renderPlatformConfig = (platform: PlatformConfig, index: number) => {
    const { platform: platformType, config } = platform

    return (
      <div key={index} className="border rounded-lg p-4 mb-4 bg-gray-50">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold capitalize">{platformType} Configuration</h3>
          <button
            type="button"
            onClick={() => removePlatform(index)}
            className="text-red-600 hover:text-red-800 text-sm"
          >
            Remove
          </button>
        </div>

        {/* Platform Type (read-only) */}
        <div className="mb-3">
          <label className="block text-sm font-medium mb-1">Platform</label>
          <input
            type="text"
            value={platformType}
            disabled
            className="w-full px-3 py-2 border rounded-md bg-gray-100 dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          />
        </div>

        {/* Platform-specific fields */}
        {platformType === "discord" && (
          <>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">
                Guild ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={config.guildId || ""}
                onChange={(e) =>
                  updatePlatformConfig(index, "config", { guildId: e.target.value })
                }
                placeholder="123456789012345678"
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                required
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">
                Bot Token <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={config.botToken || ""}
                onChange={(e) =>
                  updatePlatformConfig(index, "config", { botToken: e.target.value })
                }
                placeholder="MTIzNDU2Nzg5MDEyMzQ1Njc4OQ.ABC.DEF-xyz"
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                required
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">
                Invite Link <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={config.inviteLink || ""}
                onChange={(e) =>
                  updatePlatformConfig(index, "config", { inviteLink: e.target.value })
                }
                placeholder="https://discord.gg/..."
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                required
              />
            </div>
          </>
        )}

        {platformType === "telegram" && (
          <>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">
                Channel ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={config.channelId || ""}
                onChange={(e) =>
                  updatePlatformConfig(index, "config", { channelId: e.target.value })
                }
                placeholder="@channelname or -123456789"
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                required
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">
                Chat ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={config.chatId || ""}
                onChange={(e) =>
                  updatePlatformConfig(index, "config", { chatId: e.target.value })
                }
                placeholder="-123456789"
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                required
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">
                Bot Token <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={config.botToken || ""}
                onChange={(e) =>
                  updatePlatformConfig(index, "config", { botToken: e.target.value })
                }
                placeholder="123456789:ABC-DEF-xyz"
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                required
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">Invite Link</label>
              <input
                type="text"
                value={config.inviteLink || ""}
                onChange={(e) =>
                  updatePlatformConfig(index, "config", { inviteLink: e.target.value })
                }
                placeholder="https://t.me/..."
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              />
            </div>
          </>
        )}

        {platformType === "twitter" && (
          <>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">
                API Key <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={config.apiKey || ""}
                onChange={(e) =>
                  updatePlatformConfig(index, "config", { apiKey: e.target.value })
                }
                placeholder="Your Twitter API Key"
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                required
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">
                API Secret <span className="text-red-500">*</span>
              </label>
              <input
                type="password"
                value={config.apiSecret || ""}
                onChange={(e) =>
                  updatePlatformConfig(index, "config", { apiSecret: e.target.value })
                }
                placeholder="Your Twitter API Secret"
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                required
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">
                Follow User ID <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={config.followUserId || ""}
                onChange={(e) =>
                  updatePlatformConfig(index, "config", { followUserId: e.target.value })
                }
                placeholder="1234567890"
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
                required
              />
            </div>
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">Follow Username</label>
              <input
                type="text"
                value={config.followUsername || ""}
                onChange={(e) =>
                  updatePlatformConfig(index, "config", { followUsername: e.target.value })
                }
                placeholder="@username"
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              />
            </div>
          </>
        )}

        {/* Common platform options */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={platform.isRequired || false}
                onChange={(e) => updatePlatformConfig(index, "isRequired", e.target.checked)}
                className="mr-2"
              />
              <span className="text-sm">Required</span>
            </label>
          </div>
          <div>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={platform.isActive !== false}
                onChange={(e) => updatePlatformConfig(index, "isActive", e.target.checked)}
                className="mr-2"
              />
              <span className="text-sm">Active</span>
            </label>
          </div>
        </div>
      </div>
    )
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    // Validation
    if (!formData.name.trim()) {
      toast.error("Quest name is required")
      return
    }

    if (formData.platforms.length === 0) {
      toast.error("At least one platform is required")
      return
    }

    // Validate each platform has required fields
    for (let i = 0; i < formData.platforms.length; i++) {
      const platform = formData.platforms[i]
      if (platform.platform === "discord") {
        if (!platform.config.guildId || !platform.config.botToken || !platform.config.inviteLink) {
          toast.error(`Platform ${i + 1} (Discord): Guild ID, Bot Token, and Invite Link are required`)
          return
        }
      } else if (platform.platform === "telegram") {
        if (!platform.config.channelId || !platform.config.chatId || !platform.config.botToken) {
          toast.error(
            `Platform ${i + 1} (Telegram): Channel ID, Chat ID, and Bot Token are required`
          )
          return
        }
      } else if (platform.platform === "twitter") {
        if (!platform.config.apiKey || !platform.config.apiSecret || !platform.config.followUserId) {
          toast.error(
            `Platform ${i + 1} (Twitter): API Key, API Secret, and Follow User ID are required`
          )
          return
        }
      }
    }

    setIsSubmitting(true)

    try {
      if (initialData?._id) {
        await updateSocialQuestCommunity(initialData._id, formData)
        toast.success("Social quest updated successfully!")
      } else {
        await createSocialQuestCommunity(formData)
        toast.success("Social quest created successfully!")
      }

      if (onSuccess) {
        onSuccess()
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to save social quest")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Info */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold">Create Social Quest</h2>

        <div>
          <label className="block text-sm font-medium mb-1">
            Quest Name <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData((prev) => ({ ...prev, name: e.target.value }))}
            placeholder="Join Our Discord Community"
            className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            value={formData.description || ""}
            onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
            placeholder="Quest description..."
            rows={3}
            className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Company Name</label>
          <input
            type="text"
            value={formData.companyName || ""}
            onChange={(e) => setFormData((prev) => ({ ...prev, companyName: e.target.value }))}
            placeholder="Company Name"
            className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          />
        </div>
      </div>

      {/* Platforms */}
      <div>
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Platforms</h3>
          <div className="flex gap-2">
            <select
              value={selectedPlatform}
              onChange={(e) => setSelectedPlatform(e.target.value)}
              className="px-3 py-2 border rounded-md"
            >
              {PLATFORMS.map((p) => (
                <option key={p} value={p}>
                  {p.charAt(0).toUpperCase() + p.slice(1)}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addPlatform}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Add Platform
            </button>
          </div>
        </div>

        {formData.platforms.length === 0 ? (
          <p className="text-gray-500 text-sm">No platforms added yet. Click "Add Platform" to get started.</p>
        ) : (
          formData.platforms.map((platform, index) => renderPlatformConfig(platform, index))
        )}
      </div>

      {/* Rewards */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-1">Reward Tokens</label>
          <input
            type="number"
            value={formData.reward.tokens}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                reward: { ...prev.reward, tokens: Number(e.target.value) || 0 },
              }))
            }
            min="0"
            className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Reward XP</label>
          <input
            type="number"
            value={formData.reward.xp}
            onChange={(e) =>
              setFormData((prev) => ({
                ...prev,
                reward: { ...prev.reward, xp: Number(e.target.value) || 0 },
              }))
            }
            min="0"
            className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
          />
        </div>
      </div>

      {/* Verification Rules */}
      <div>
        <h3 className="text-lg font-semibold mb-2">Verification Rules</h3>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="checkbox"
              checked={formData.verificationRules.requireAll}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  verificationRules: { ...prev.verificationRules, requireAll: e.target.checked },
                }))
              }
              className="mr-2"
            />
            <span>Require all platforms to be verified</span>
          </label>
          {!formData.verificationRules.requireAll && (
            <div>
              <label className="block text-sm font-medium mb-1">Minimum Required Platforms</label>
              <input
                type="number"
                value={formData.verificationRules.minRequired || 1}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    verificationRules: {
                      ...prev.verificationRules,
                      minRequired: Number(e.target.value) || 1,
                    },
                  }))
                }
                min="1"
                max={formData.platforms.length}
                className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
              />
            </div>
          )}
        </div>
      </div>

      {/* Common Invite Link */}
      <div>
        <label className="block text-sm font-medium mb-1">Common Invite Link</label>
        <input
          type="text"
          value={formData.inviteLink || ""}
          onChange={(e) => setFormData((prev) => ({ ...prev, inviteLink: e.target.value }))}
          placeholder="https://..."
          className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100"
        />
      </div>

      {/* Active Status */}
      <div>
        <label className="flex items-center">
          <input
            type="checkbox"
            checked={formData.isActive !== false}
            onChange={(e) => setFormData((prev) => ({ ...prev, isActive: e.target.checked }))}
            className="mr-2"
          />
          <span>Active (visible to users)</span>
        </label>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-2 border rounded-md hover:bg-gray-50"
            disabled={isSubmitting}
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          className="px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Saving..." : initialData?._id ? "Update Quest" : "Create Quest"}
        </button>
      </div>
    </form>
  )
}

