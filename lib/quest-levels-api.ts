import { apiGet, apiPost, apiPatch, apiDelete } from './api-helper'

// ============================================
// QUEST LEVEL TYPES
// ============================================

export interface QuestLevel {
  id: string
  levelNumber: number
  name: string
  threshold: number
  description?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
  userCount?: number
}

export interface CreateQuestLevelDto {
  levelNumber: number
  name: string
  threshold: number
  description?: string
}

export interface UpdateQuestLevelDto {
  levelNumber?: number
  name?: string
  threshold?: number
  description?: string
  isActive?: boolean
}

export interface QuestLevelResponse {
  success: boolean
  data?: QuestLevel | QuestLevel[]
  message?: string
}

// ============================================
// QUEST LEVEL API FUNCTIONS
// ============================================

/**
 * Get all quest levels (admin only)
 */
export async function getAllQuestLevels(): Promise<QuestLevelResponse> {
  return apiGet('/admin/quest-levels')
}

/**
 * Get active quest levels only
 */
export async function getActiveQuestLevels(): Promise<QuestLevelResponse> {
  return apiGet('/admin/quest-levels/active')
}

/**
 * Get quest level by ID (admin only)
 */
export async function getQuestLevelById(id: string): Promise<QuestLevelResponse> {
  return apiGet(`/admin/quest-levels/${id}`)
}

/**
 * Create a new quest level (admin only)
 */
export async function createQuestLevel(data: CreateQuestLevelDto): Promise<QuestLevelResponse> {
  return apiPost('/admin/quest-levels', data)
}

/**
 * Update a quest level (admin only)
 */
export async function updateQuestLevel(
  id: string,
  data: UpdateQuestLevelDto
): Promise<QuestLevelResponse> {
  return apiPatch(`/admin/quest-levels/${id}`, data)
}

/**
 * Delete a quest level (admin only)
 * Note: Cannot delete if users are at this level
 */
export async function deleteQuestLevel(id: string): Promise<QuestLevelResponse> {
  return apiDelete(`/admin/quest-levels/${id}`)
}
