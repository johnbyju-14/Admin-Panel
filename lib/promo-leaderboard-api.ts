/**
 * Promo Leaderboard API (admin)
 * Dedicated file for GET /promos/leaderboard only.
 */

import { apiGet } from './api-helper'

export interface PromoLeaderboardEntry {
  userId: string
  userName: string
  totalPromocodes: number
  claimed: number
  unclaimed: number
  balanceToken: number
}

export interface PromoLeaderboardMeta {
  page: number
  limit: number
  total: number
  totalPages: number
  hasNextPage: boolean
  hasPreviousPage: boolean
}

export interface PromoLeaderboardResponse {
  success: boolean
  data: PromoLeaderboardEntry[]
  meta: PromoLeaderboardMeta
}

export async function getPromoLeaderboard(
  page = 1,
  limit = 20
): Promise<PromoLeaderboardResponse> {
  const params = new URLSearchParams()
  params.set('page', String(page))
  params.set('limit', String(limit))
  return apiGet(`/promos/leaderboard?${params.toString()}`)
}
