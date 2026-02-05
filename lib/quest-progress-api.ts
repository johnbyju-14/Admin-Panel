// Uses cookie-based authentication (cookies sent automatically)
import { getBackendUrl } from './env-config'

const BASE_URL = getBackendUrl()

export interface SubmittedQuestProgress {
  _id: string;
  questId: string | {
    questId: string;
    title: string;
    mainCategory: string;
    subCategory: string;
    reward: {
      tokens: number;
      xp: number;
    };
    partnerDetails?: {
      partnerName: string;
      logo: string;
    };
  };
  userId: string | {
    _id: string;
    name: string;
    email: string;
  };
  sessionId: string;
  status: "SUBMITTED";
  progress: {
    currentStep: number;
    totalSteps: number;
    checkpoints: Array<{
      step: number;
      completed: boolean;
      completedAt?: string;
    }>;
  };
  proof?: {
    type: string;
    url?: string;
    description?: string;
  };
  notes?: string;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmittedQuestProgressResponse {
  data: SubmittedQuestProgress[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

/**
 * List submitted quest progress that needs admin verification
 */
export async function listSubmittedQuestProgress(filters?: {
  page?: number;
  limit?: number;
  questId?: string;
  mainCategory?: string;
}): Promise<SubmittedQuestProgressResponse> {

  const query = new URLSearchParams();
  if (filters?.page) query.append("page", filters.page.toString());
  if (filters?.limit) query.append("limit", filters.limit.toString());
  if (filters?.questId) query.append("questId", filters.questId);
  if (filters?.mainCategory) query.append("mainCategory", filters.mainCategory);

  const response = await fetch(`${BASE_URL}/admin/quests/progress/submitted?${query.toString()}`, {
    method: "GET",
    credentials: "include", // Important: include cookies for authentication
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Unknown error" }));
    throw new Error(errorData.message || "Failed to fetch submitted quest progress");
  }

  return response.json();
}

/**
 * Verify quest progress (approve submission)
 */
export async function verifyQuestProgress(
  questId: string,
  userId: string,
  notes?: string
): Promise<{ message: string; progress: any }> {

  const response = await fetch(`${BASE_URL}/quests/userProgress/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include", // Important: include cookies for authentication
    body: JSON.stringify({ questId, userId, notes }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Unknown error" }));
    throw new Error(errorData.message || "Failed to verify quest progress");
  }

  return response.json();
}

/**
 * Reject quest progress
 */
export async function rejectQuestProgress(
  questId: string,
  userId: string,
  rejectionReason: string,
  notes?: string
): Promise<{ message: string; progress: any }> {

  const response = await fetch(`${BASE_URL}/quests/progress/reject`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include", // Important: include cookies for authentication
    body: JSON.stringify({ questId, userId, reason: rejectionReason, notes }),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ message: "Unknown error" }));
    throw new Error(errorData.message || "Failed to reject quest progress");
  }

  return response.json();
}

