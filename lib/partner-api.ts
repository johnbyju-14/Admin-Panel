/**
 * Partner Management API Utilities
 * Admin-only APIs for managing partner applications and approvals
 * Uses cookie-based authentication (cookies sent automatically)
 */

import { getBackendUrl } from './env-config'

const BASE_URL = getBackendUrl()

export interface PartnerApplication {
  _id: string
  userId: string
  partnerId: string
  companyName: string
  contactEmail: string
  website?: string
  logo?: string
  description?: string
  status: "pending" | "approved" | "rejected" | "suspended"
  isPartner: boolean
  createdAt: string
  updatedAt: string
  approvedBy?: string
  approvedAt?: string
  rejectedBy?: string
  rejectedAt?: string
  rejectionReason?: string
}

export interface PartnerListResponse {
  data: PartnerApplication[]
  pagination: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

export interface PartnerDetailsResponse {
  user: {
    userId: string
    name: string
    email: string
    role: string
  }
  partnerProfile: PartnerApplication
}

/**
 * List all partner applications
 * @param filters - Filter options
 * @param filters.status - Filter by status (pending, approved, rejected, suspended)
 * @param filters.page - Page number
 * @param filters.limit - Items per page
 */
export async function listPartners(filters?: {
  status?: "pending" | "approved" | "rejected" | "suspended"
  page?: number
  limit?: number
}): Promise<PartnerListResponse> {
  const queryParams = new URLSearchParams()
  if (filters?.status) queryParams.append("status", filters.status)
  if (filters?.page) queryParams.append("page", filters.page.toString())
  if (filters?.limit) queryParams.append("limit", filters.limit.toString())

  const url = `${BASE_URL}/admin/partners/pending${queryParams.toString() ? `?${queryParams.toString()}` : ""}`

  const response = await fetch(url, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include", // Important: include cookies for authentication
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Unknown error" }))
    throw new Error(errorData.message || "Failed to fetch partners")
  }

  return response.json()
}

/**
 * Approve a partner application
 * @param userId - User ID to approve
 * @param notes - Optional approval notes
 */
export async function approvePartner(
  userId: string,
  notes?: string
): Promise<{ message: string; partnerProfile: PartnerApplication }> {
  const response = await fetch(`${BASE_URL}/admin/partners/approve`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include", // Important: include cookies for authentication
    body: JSON.stringify({ userId, notes }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Unknown error" }))
    throw new Error(errorData.message || "Failed to approve partner")
  }

  return response.json()
}

/**
 * Reject a partner application
 * @param userId - User ID to reject
 * @param rejectionReason - Reason for rejection
 */
export async function rejectPartner(
  userId: string,
  rejectionReason: string
): Promise<{ message: string; partnerProfile: PartnerApplication }> {
  const response = await fetch(`${BASE_URL}/admin/partners/reject`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include", // Important: include cookies for authentication
    body: JSON.stringify({ userId, rejectionReason }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Unknown error" }))
    throw new Error(errorData.message || "Failed to reject partner")
  }

  return response.json()
}

/**
 * Suspend a partner
 * @param userId - User ID to suspend
 * @param reason - Reason for suspension
 */
export async function suspendPartner(
  userId: string,
  reason: string
): Promise<{ message: string; partnerProfile: PartnerApplication }> {
  const response = await fetch(`${BASE_URL}/admin/partners/suspend`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include", // Important: include cookies for authentication
    body: JSON.stringify({ userId, reason }),
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Unknown error" }))
    throw new Error(errorData.message || "Failed to suspend partner")
  }

  return response.json()
}

/**
 * Get partner details
 * @param userId - User ID to get details for
 */
export async function getPartnerDetails(userId: string): Promise<PartnerDetailsResponse> {
  const response = await fetch(`${BASE_URL}/admin/partners/${userId}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include", // Important: include cookies for authentication
  })

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Unknown error" }))
    throw new Error(errorData.message || "Failed to fetch partner details")
  }

  return response.json()
}

