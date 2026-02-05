/**
 * Referral API (admin)
 * Leaderboard, referees list, and reward config.
 */

import { apiGet, apiPatch } from './api-helper'

export interface ReferralLeaderboardItem {
  id: string
  userId: string
  username: string
  tokenBalance: number
  count: number
  dateOfJoin: string
}

export interface ReferralLeaderboardMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage?: boolean
  hasPreviousPage?: boolean
}

export interface ReferralLeaderboardResponse {
  success: boolean
  data: ReferralLeaderboardItem[]
  meta: ReferralLeaderboardMeta
}

export interface RefereeItem {
  id?: string
  userId?: string
  username?: string
  dateOfJoin?: string
  [key: string]: unknown
}

export interface RefereesResponse {
  success: boolean
  data: RefereeItem[]
  meta?: ReferralLeaderboardMeta
}

export async function getReferralLeaderboard(
  page = 1,
  limit = 20
): Promise<ReferralLeaderboardResponse> {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))
  return apiGet(`/referrals/leaderboard?${params.toString()}`)
}

export async function getRefereesByReferrerId(userId: string): Promise<RefereesResponse> {
  return apiGet(`/referrals/leaderboard?userId=${encodeURIComponent(userId)}`)
}

// --- Reward config (admin/referrals) ---

export interface ReferralRewardConfig {
  tokenAmount: number
  updatedAt: string
  updatedBy?: string | null
}

export interface ReferralRewardConfigResponse {
  success: boolean
  data: ReferralRewardConfig
}

export async function getReferralRewardConfig(): Promise<ReferralRewardConfigResponse> {
  return apiGet('/admin/referrals/reward-config')
}

export async function updateReferralRewardConfig(
  tokenAmount: number
): Promise<ReferralRewardConfigResponse> {
  return apiPatch('/admin/referrals/reward-config', { tokenAmount })
}
