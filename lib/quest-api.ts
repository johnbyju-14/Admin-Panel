
import { apiGet, apiPost, apiPut, apiPatch, apiDelete } from './api-helper'
import { getBackendUrl } from './env-config'

// Quest Category enum matching backend
export type QuestCategory = "QUEGA" | "PARTNER" | "UGQ" | "DYNAMIC"

// Action Type enum matching backend
export type ActionType = "PLAY_GAME" | "JOIN_SOCIAL" | "SUBMIT_PROOF" | "WATCH_VIDEO" | "ONCHAIN_ACTION"

// Proof Type options for verification
export type ProofType = "GAME_EVENT" | "SOCIAL_MEMBERSHIP" | "MANUAL_REVIEW" | "SCREENSHOT" | "TRANSACTION_HASH" | "VIDEO_COMPLETION"

// Verification Type enum matching backend
export type VerificationType = "AUTO" | "MANUAL"

// Social Platform enum matching backend
export type SocialPlatform = "DISCORD" | "TELEGRAM" | "TWITTER" | "YOUTUBE" | "INSTAGRAM"

export interface QuestSubcategory {
  id: string
  name: string
  createdBy?: string
  createdAt: string
}

export interface Game {
  id: string
  name: string
  type: string
  subType: string
  category?: string
  mode: string
  description: string
  image: string
  isActive: boolean
  pointSystem: string
  fixedPoints?: number
  pointsPerItem?: number
  maxPoints: number
  durationSeconds?: number
  requiresMatchResult: boolean
  howToPlay?: any
  priority: number
  isBoosted: boolean
  createdAt?: string
}

export interface CreateGameDto {
  name: string
  type: "FINITE" | "INFINITE"
  subType: "STRATEGY" | "PUZZLE" | "ACTION" | "SPORT" | "RACING" | "ARCADE" | "CASUAL"
  mode: "PVC" | "PVP"
  description: string
  howToPlay: string[]
  image: string
  pointSystem: "FIXED" | "INFINITE"
  fixedPoints?: number
  pointsPerItem?: number
  maxPoints: number
  durationSeconds?: number
  requiresMatchResult?: boolean
  isActive?: boolean
}

export interface RewardDto {
  tokens: number
}

export interface RewardPoolDto {
  totalAllocated: number
}

export interface QuestRequirementDto {
  title: string
  action: string
  proofType: string
  gameType?: string
  targetValue?: number
  comparator?: string
}

export interface RestrictionDto {
  minLevel?: number
}

export interface SocialPlatformConfigDto {
  platform: string
  config: Record<string, any>
}

export interface VerificationDto {
  method: VerificationType
  platforms?: SocialPlatformConfigDto[]
}

// Main Quest Form Data matching CreateQuestDto from backend
export interface QuestFormData {
  // Required fields
  title: string
  description: string
  mainCategory: QuestCategory
  subcategoryId: string
  launchAt: string
  expiresAt: string
  priority: number
  isFeatured: boolean
  reward: RewardDto
  requirements: QuestRequirementDto[]
  
  // Optional fields
  customSubCategory?: string
  rewardPool?: RewardPoolDto
  restriction?: RestrictionDto
  verification?: VerificationDto
  bannerImage?: string
  deeplink?: string
  /** If true, create quest as SCHEDULED (auto-go-live at launchAt). Only used on create. */
  scheduled?: boolean
}

export interface QuestResponse {
  success: boolean
  data: any
  message?: string
}

/**
 * Get all quest subcategories
 */
export async function getSubcategories(): Promise<{ success: boolean; data: QuestSubcategory[] }> {
  return apiGet('/admin/quests/subcategories')
}

/**
 * Get all active games
 * @returns Promise with games list
 */
export async function getGames(): Promise<{ success: boolean; data: Game[] }> {
  return apiGet('/games')
}

/**
 * Create a new game (admin only)
 * @param data - Game creation data
 * @returns Promise with created game
 */
export async function createGame(data: CreateGameDto): Promise<QuestResponse> {
  return apiPost('/games/admin', data)
}

/**
 * Create a new game with file upload (admin only)
 * @param data - Game creation data
 * @param thumbnailFile - Thumbnail image file
 * @returns Promise with created game
 */
export async function createGameWithFile(data: CreateGameDto, thumbnailFile: File): Promise<QuestResponse> {
  const formData = new FormData()
  
  // Add all game fields
  formData.append('name', data.name)
  formData.append('type', data.type)
  formData.append('subType', data.subType)
  formData.append('mode', data.mode)
  formData.append('description', data.description)
  formData.append('howToPlay', JSON.stringify(data.howToPlay))
  formData.append('pointSystem', data.pointSystem)
  formData.append('maxPoints', data.maxPoints.toString())
  
  if (data.fixedPoints !== undefined) {
    formData.append('fixedPoints', data.fixedPoints.toString())
  }
  
  if (data.pointsPerItem !== undefined) {
    formData.append('pointsPerItem', data.pointsPerItem.toString())
  }
  
  if (data.durationSeconds !== undefined) {
    formData.append('durationSeconds', data.durationSeconds.toString())
  }
  
  if (data.requiresMatchResult !== undefined) {
    formData.append('requiresMatchResult', data.requiresMatchResult.toString())
  }
  
  // Add thumbnail file
  formData.append('thumbnail', thumbnailFile)

  const BASE_URL = getBackendUrl()
  const response = await fetch(`${BASE_URL}/games/admin`, {
    method: 'POST',
    headers: {
      // Don't set Content-Type - browser will set it with boundary for multipart
      // Don't set Authorization - using httpOnly cookies instead
    },
    credentials: 'include', // Send httpOnly cookies automatically
    body: formData,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to create game' }))
    throw new Error(error.message || 'Failed to create game')
  }

  return response.json()
}

/**
 * Update a game (admin only)
 * @param gameId - Game ID to update
 * @param data - Partial game data
 * @returns Promise with updated game
 */
export async function updateGame(gameId: string, data: Partial<CreateGameDto>): Promise<QuestResponse> {
  return apiPut(`/games/admin/${gameId}`, data)
}

/**
 * Update a game with optional file upload (admin only)
 * @param gameId - Game ID to update
 * @param data - Partial game data
 * @param thumbnailFile - Optional thumbnail image file
 * @returns Promise with updated game
 */
export async function updateGameWithFile(
  gameId: string, 
  data: Partial<CreateGameDto>, 
  thumbnailFile?: File
): Promise<QuestResponse> {
  // If no file, use regular JSON update
  if (!thumbnailFile) {
    return apiPut(`/games/admin/${gameId}`, data)
  }

  // With file, use multipart/form-data
  const formData = new FormData()
  
  // Add only provided fields
  if (data.name) formData.append('name', data.name)
  if (data.type) formData.append('type', data.type)
  if (data.subType) formData.append('subType', data.subType)
  if (data.mode) formData.append('mode', data.mode)
  if (data.description) formData.append('description', data.description)
  if (data.howToPlay) formData.append('howToPlay', JSON.stringify(data.howToPlay))
  if (data.pointSystem) formData.append('pointSystem', data.pointSystem)
  if (data.maxPoints !== undefined) formData.append('maxPoints', data.maxPoints.toString())
  if (data.fixedPoints !== undefined) formData.append('fixedPoints', data.fixedPoints.toString())
  if (data.pointsPerItem !== undefined) formData.append('pointsPerItem', data.pointsPerItem.toString())
  if (data.durationSeconds !== undefined) formData.append('durationSeconds', data.durationSeconds.toString())
  if (data.requiresMatchResult !== undefined) formData.append('requiresMatchResult', data.requiresMatchResult.toString())
  if (data.isActive !== undefined) formData.append('isActive', data.isActive.toString())
  
  // Add thumbnail file
  formData.append('thumbnail', thumbnailFile)

  const BASE_URL = getBackendUrl()
  const response = await fetch(`${BASE_URL}/games/admin/${gameId}`, {
    method: 'PUT',
    headers: {
      // Don't set Content-Type - browser will set it with boundary for multipart
      // Don't set Authorization - using httpOnly cookies instead
    },
    credentials: 'include', // Send httpOnly cookies automatically
    body: formData,
  })

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: 'Failed to update game' }))
    throw new Error(error.message || 'Failed to update game')
  }

  return response.json()
}

/**
 * Get game by ID (admin only)
 * @param gameId - Game ID
 * @returns Promise with game details
 */
export async function getGameById(gameId: string): Promise<QuestResponse> {
  return apiGet(`/games/admin/${gameId}`)
}

/**
 * Delete/deactivate a game (admin only)
 * @param gameId - Game ID to delete
 * @returns Promise with success response
 */
export async function deleteGame(gameId: string): Promise<QuestResponse> {
  return apiDelete(`/games/admin/${gameId}`)
}

/**
 * Get boosted games ordered by priority
 * @returns Promise with boosted games list
 */
export async function getBoostedGames(): Promise<{ success: boolean; data: Game[] }> {
  return apiGet('/games/boosted')
}

/**
 * Boost a game with priority (admin only)
 * @param gameId - Game ID to boost
 * @param priority - Priority level (1-10, higher = shown first)
 * @returns Promise with success response
 */
export async function boostGame(gameId: string, priority: number): Promise<QuestResponse> {
  return apiPatch(`/games/admin/${gameId}/boost`, { priority })
}

/**
 * Unboost a game (admin only)
 * @param gameId - Game ID to unboost
 * @returns Promise with success response
 */
export async function unboostGame(gameId: string): Promise<QuestResponse> {
  return apiPatch(`/games/admin/${gameId}/unboost`, {})
}

/**
 * Create a new quest
 * @param data - Quest form data
 * @returns Promise with quest response
 */
export async function createQuest(data: QuestFormData): Promise<QuestResponse> {
  return apiPost('/admin/quests', data)
}

/**
 * Update an existing quest
 * @param questId - Quest ID to update
 * @param data - Partial quest form data
 * @returns Promise with quest response
 */
export async function updateQuest(questId: string, data: Partial<QuestFormData>): Promise<QuestResponse> {
  return apiPatch(`/admin/quests/${questId}`, data)
}

/**
 * Publish a quest (change status from DRAFT to LIVE)
 * @param questId - Quest ID to publish
 * @returns Promise with quest response
 */
export async function publishQuest(questId: string): Promise<QuestResponse> {
  return apiPost(`/admin/quests/${questId}/publish`, {})
}

/**
 * Pause a quest
 * @param questId - Quest ID to pause
 * @returns Promise with quest response
 */
export async function pauseQuest(questId: string): Promise<QuestResponse> {
  return apiPost(`/admin/quests/${questId}/pause`, {})
}

/**
 * Resume a quest (change status from PAUSED to LIVE)
 * @param questId - Quest ID to resume
 * @returns Promise with quest response
 */
export async function resumeQuest(questId: string): Promise<QuestResponse> {
  return apiPost(`/admin/quests/${questId}/resume`, {})
}

/**
 * Archive a quest
 * @param questId - Quest ID to archive
 * @returns Promise with quest response
 */
export async function archiveQuest(questId: string): Promise<QuestResponse> {
  return apiPost(`/admin/quests/${questId}/archive`, {})
}

/**
 * Get all quests (admin view)
 */
export async function getAllQuests(filters?: {
  category?: string
  subcategoryId?: string
  status?: string
  page?: number
  limit?: number
}): Promise<QuestResponse> {
  const params = new URLSearchParams()

  if (filters?.category) params.set("category", filters.category)
  if (filters?.subcategoryId) params.set("subcategoryId", filters.subcategoryId)
  if (filters?.status) params.set("status", filters.status)
  if (filters?.page !== undefined) params.set("page", String(filters.page))
  if (filters?.limit !== undefined) params.set("limit", String(filters.limit))

  const query = params.toString()
  const url = query ? `/admin/quests?${query}` : `/admin/quests`

  return apiGet(url)
}

/**
 * Get quest by ID (admin view)
 */
export async function getQuestById(questId: string): Promise<QuestResponse> {
  return apiGet(`/admin/quests/${questId}`)
}

