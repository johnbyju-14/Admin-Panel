// Uses cookie-based authentication (cookies sent automatically)
import { getBackendUrl } from './env-config'

const BASE_URL = getBackendUrl()

export interface PendingQuest {
  _id: string;
  questId: string;
  title: string;
  description: string;
  mainCategory: string;
  subCategory: string;
  questType: string;
  reward: {
    tokens: number;
    xp: number;
  };
  stats: {
    totalParticipants: number;
    totalCompletions: number;
  };
  partnerDetails?: {
    partnerUserId: any;
    partnerName: string;
    logo: string;
  };
  bannerImage: string;
  expiresAt: string;
  launchAt: string;
  priority: number;
  gating: any;
  questStatus: string;
  approval: {
    requiresApproval: boolean;
    status: "pending" | "approved" | "rejected";
    approvedBy?: any;
    approvedAt?: string;
    rejectedBy?: any;
    rejectedAt?: string;
    rejectionReason?: string;
  };
  createdAt: string;
  createdBy: any;
}

export interface PendingQuestsResponse {
  data: PendingQuest[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

/**
 * List pending quests that require admin approval
 */
export async function listPendingQuests(filters?: {
  page?: number;
  limit?: number;
  mainCategory?: string;
}): Promise<PendingQuestsResponse> {

  const query = new URLSearchParams();
  if (filters?.page) query.append("page", filters.page.toString());
  if (filters?.limit) query.append("limit", filters.limit.toString());
  if (filters?.mainCategory) query.append("mainCategory", filters.mainCategory);

  const response = await fetch(`${BASE_URL}/admin/quests/pending?${query.toString()}`, {
    method: "GET",
    credentials: "include", // Important: include cookies for authentication
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Unknown error" }));
    throw new Error(errorData.message || "Failed to fetch pending quests");
  }

  return response.json();
}

/**
 * Approve a pending quest
 */
export async function approveQuest(
  questId: string,
  notes?: string
): Promise<{ message: string; quest: any }> {

  const response = await fetch(`${BASE_URL}/admin/quests/approve`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include", // Important: include cookies for authentication
    body: JSON.stringify({ questId, notes }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Unknown error" }));
    throw new Error(errorData.message || "Failed to approve quest");
  }

  return response.json();
}

/**
 * Reject a pending quest
 */
export async function rejectQuest(
  questId: string,
  rejectionReason: string
): Promise<{ message: string; quest: any }> {

  const response = await fetch(`${BASE_URL}/admin/quests/reject`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include", // Important: include cookies for authentication
    body: JSON.stringify({ questId, rejectionReason }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Unknown error" }));
    throw new Error(errorData.message || "Failed to reject quest");
  }

  return response.json();
}

