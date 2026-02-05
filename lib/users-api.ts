/**
 * Users Management API Utilities
 * Admin-only APIs for managing users
 */

import { apiGet, apiPost } from './api-helper'

export interface User {
  id: string
  role: string
  status: 'ACTIVE' | 'BLOCKED' | 'DELETED'
  createdAt: string
  updatedAt: string
  profile: {
    username: string
    displayName: string | null
    avatarUrl: string | null
  } | null
  providers: Array<{
    provider: string
    email: string | null
    createdAt: string
  }>
  _count: {
    sessions: number
    userQuests: number
  }
}

export interface UserStats {
  totalUsers: number
  adminCount: number
  usersToday: number
  usersThisWeek: number
  usersThisMonth: number
}

export interface ProviderStats {
  [provider: string]: number
}

export interface GetAllUsersResponse {
  success: boolean
  data: User[]
  meta: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
}

export interface UserStatsResponse {
  success: boolean
  data: UserStats
}

export interface ProviderStatsResponse {
  success: boolean
  data: ProviderStats
}

export interface PromoteToAdminResponse {
  success: boolean
  message: string
  data: any
}

export interface BanUserResponse {
  success: boolean
  message: string
  data: User
}

export interface UnbanUserResponse {
  success: boolean
  message: string
  data: User
}

/**
 * Get all users with pagination and filters
 */
export async function getAllUsers(params?: {
  page?: number
  limit?: number
  provider?: string
  role?: string
}): Promise<GetAllUsersResponse> {
  const queryParams = new URLSearchParams()
  if (params?.page) queryParams.set('page', String(params.page))
  if (params?.limit) queryParams.set('limit', String(params.limit))
  if (params?.provider) queryParams.set('provider', params.provider)
  if (params?.role) queryParams.set('role', params.role)

  const query = queryParams.toString()
  const url = query ? `/admin/users?${query}` : '/admin/users'

  return apiGet(url)
}

/**
 * Get user statistics
 */
export async function getUserStats(): Promise<UserStatsResponse> {
  return apiGet('/admin/users/stats')
}

/**
 * Get provider statistics
 */
export async function getProviderStats(): Promise<ProviderStatsResponse> {
  return apiGet('/admin/users/provider-stats')
}

/**
 * Promote a user to admin
 * @param userId - User ID to promote
 * @param reason - Reason for promotion
 */
export async function promoteToAdmin(
  userId: string,
  reason?: string
): Promise<PromoteToAdminResponse> {
  return apiPost(`/admin/users/${userId}/promote`, { reason })
}

/**
 * Ban a user
 * @param userId - User ID to ban
 * @param reason - Reason for ban
 */
export async function banUser(
  userId: string,
  reason?: string
): Promise<BanUserResponse> {
  return apiPost(`/admin/users/${userId}/ban`, { userId, reason })
}

/**
 * Unban a user
 * @param userId - User ID to unban
 */
export async function unbanUser(
  userId: string
): Promise<UnbanUserResponse> {
  return apiPost(`/admin/users/${userId}/unban`, { userId })
}

