/**
 * Promo Code API Utilities
 * Handles API calls for promo code management
 */

import { apiGet, apiPost } from './api-helper'

export type PromoType = 'UNIQUE' | 'COMMON' | 'EARLY_USER'

export interface CreatePromoDto {
  tokenAmount: number
  maxTotalClaims: number
  type: PromoType
  expiresAt?: string
  metadata?: Record<string, any>
}

export interface Promo {
  id: string
  promoCode: string
  type: PromoType
  tokenAmount: string
  maxTotalClaims: number
  currentClaims: number
  expiresAt: string
  isActive: boolean
  createdBy: string
  createdAt: string
  updatedAt: string
  metadata?: Record<string, any>
}

export interface PromoClaim {
  id: string
  userId: string
  promoId: string
  tokensAwarded: string
  claimedAt: string
  user?: {
    profile: {
      username: string
      displayName: string
    }
  }
}

export interface CreatePromoResponse {
  success: boolean
  data: {
    promoCode: string
    type: PromoType
    tokenAmount: string
    maxTotalClaims: number
    expiresAt: string
    createdAt: string
  }
}

export interface GetAllPromosResponse {
  success: boolean
  data: Promo[]
  meta?: {
    total: number
    active: number
    expired: number
  }
}

export interface GetPromoClaimsResponse {
  success: boolean
  data: PromoClaim[]
}

/**
 * Create a new promo code (Admin or User)
 */
export async function createPromo(data: CreatePromoDto): Promise<CreatePromoResponse> {
  return apiPost('/promos/allocate', data)
}

/**
 * Get all promo codes (Admin only - TODO: backend endpoint needed)
 */
export async function getAllPromos(): Promise<GetAllPromosResponse> {
  return apiGet('/admin/promos')
}

/**
 * Get promo code details (Admin only - TODO: backend endpoint needed)
 */
export async function getPromoById(promoId: string): Promise<{ success: boolean; data: Promo }> {
  return apiGet(`/admin/promos/${promoId}`)
}

/**
 * Get promo code claims/usage (Admin only - TODO: backend endpoint needed)
 */
export async function getPromoClaims(promoId: string): Promise<GetPromoClaimsResponse> {
  return apiGet(`/admin/promos/${promoId}/claims`)
}

/**
 * Deactivate a promo code (Admin only - TODO: backend endpoint needed)
 */
export async function deactivatePromo(promoId: string): Promise<{ success: boolean; message: string }> {
  return apiPost(`/admin/promos/${promoId}/deactivate`, {})
}

/**
 * Reactivate a promo code (Admin only - TODO: backend endpoint needed)
 */
export async function reactivatePromo(promoId: string): Promise<{ success: boolean; message: string }> {
  return apiPost(`/admin/promos/${promoId}/reactivate`, {})
}
