/**
 * Social Quest API Utilities
 * Handles API calls for social quest community management (Admin only)
 * Uses cookie-based authentication (cookies sent automatically)
 * 
 * ⭐ REFACTORED: Now uses centralized api-helper for consistent error handling
 */

import { apiGet, apiPost, apiPut, apiDelete } from './api-helper'

export interface PlatformConfig {
  platform: "discord" | "telegram" | "twitter" | "instagram" | "reddit"
  config: {
    // Discord-specific
    guildId?: string
    // Telegram-specific
    channelId?: string
    chatId?: string
    // Twitter-specific
    apiKey?: string
    apiSecret?: string
    followUserId?: string
    followUsername?: string
    // Common fields (used by multiple platforms)
    botToken?: string // Used by Discord and Telegram
    inviteLink?: string // Used by all platforms
    [key: string]: any
  }
  isActive?: boolean
  isRequired?: boolean
  verificationMethod?: "api_check" | "bot_verification" | "webhook" | "manual"
}

export interface SocialQuestFormData {
  _id?: string
  name: string
  description?: string
  platforms: PlatformConfig[]
  reward: {
    tokens: number
    xp: number
  }
  verificationRules: {
    requireAll: boolean
    minRequired?: number
  }
  inviteLink?: string
  companyName?: string
  partnerId?: string | null
  isActive?: boolean
  metadata?: Record<string, any>
}

export interface SocialQuestResponse {
  message: string
  community: any
}

/**
 * Create a new social quest community
 */
export async function createSocialQuestCommunity(
  data: SocialQuestFormData
): Promise<SocialQuestResponse> {
  // ⭐ REFACTORED: Using centralized apiPost helper
  return apiPost('/admin/social-quest-communities', data)
}

/**
 * Update an existing social quest community
 */
export async function updateSocialQuestCommunity(
  id: string,
  data: Partial<SocialQuestFormData>
): Promise<SocialQuestResponse> {
  // ⭐ REFACTORED: Using centralized apiPut helper
  return apiPut(`/admin/social-quest-communities/${id}`, data)
}

/**
 * Get list of social quest communities
 */
export async function listSocialQuestCommunities(filters?: {
  page?: number
  limit?: number
  isActive?: boolean
  platform?: string
  search?: string
}): Promise<any> {
  // ⭐ REFACTORED: Using centralized apiGet helper
  const queryParams = new URLSearchParams()
  if (filters?.page) queryParams.append("page", filters.page.toString())
  if (filters?.limit) queryParams.append("limit", filters.limit.toString())
  if (filters?.isActive !== undefined) queryParams.append("isActive", filters.isActive.toString())
  if (filters?.platform) queryParams.append("platform", filters.platform)
  if (filters?.search) queryParams.append("search", filters.search)

  const query = queryParams.toString()
  const url = query ? `/admin/social-quest-communities?${query}` : `/admin/social-quest-communities`

  return apiGet(url)
}

/**
 * Get single social quest community by ID
 */
export async function getSocialQuestCommunityById(id: string): Promise<any> {
  // ⭐ REFACTORED: Using centralized apiGet helper
  return apiGet(`/admin/social-quest-communities/${id}`)
}

/**
 * Delete (deactivate) a social quest community
 */
export async function deleteSocialQuestCommunity(id: string): Promise<{ message: string }> {
  // ⭐ REFACTORED: Using centralized apiDelete helper
  return apiDelete(`/admin/social-quest-communities/${id}`)
}

/**
 * Test platform connection
 */
export async function testPlatformConnection(
  id: string,
  platform: string
): Promise<{ connected: boolean; message: string; status: number }> {
  // ⭐ REFACTORED: Using centralized apiPost helper
  return apiPost(`/admin/social-quest-communities/${id}/test-connection`, { platform })
}

