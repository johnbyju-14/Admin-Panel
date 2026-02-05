"use server"

import { apiPost, apiGet } from "@/lib/api-helper"

export type NotificationFormState = {
  status: "idle" | "success" | "error"
  message: string
}

const initialNotificationState: NotificationFormState = {
  status: "idle",
  message: "",
}

export async function sendNotification(
  _prevState: NotificationFormState = initialNotificationState,
  formData: FormData
): Promise<NotificationFormState> {
  const title = formData.get("title")?.toString().trim() ?? ""
  const message = formData.get("message")?.toString().trim() ?? ""
  const durationRaw = formData.get("duration")?.toString() ?? "12"
  const durationType = formData.get("durationType")?.toString() || "hours"
  const link = formData.get("link")?.toString().trim() ?? ""
  const priority = formData.get("priority")?.toString() || "Normal"
  const category = formData.get("category")?.toString() || "Others"
  const duration = Number(durationRaw)

  if (!title || !message) {
    return {
      status: "error",
      message: "Title and message are required.",
    }
  }

  if (!Number.isFinite(duration) || duration <= 0) {
    return {
      status: "error",
      message: "Duration must be a positive number.",
    }
  }

  try {
    // Map priority to backend enum format (Normal -> NORMAL, High -> HIGH, Critical -> CRITICAL)
    const priorityEnum = priority.toUpperCase()
    const durationTypeEnum = durationType.toUpperCase()

    const payload = {
      title,
      message,
      duration,
      durationType: durationTypeEnum,
      priority: priorityEnum,
      category: category.toUpperCase(),
      ...(link && { link }),
    }

    console.log('Sending broadcast notification:', payload)
    
    // Call the correct backend endpoint (BASE_URL already includes /api/)
    await apiPost('/notifications/admin/broadcast', payload, false)
    
    console.log('Broadcast notification sent successfully')
    
    return {
      status: "success",
      message: "Broadcast notification created successfully. It will be delivered to all users.",
    }
  } catch (error: any) {
    console.error("Notification service error:", error)
    return {
      status: "error",
      message: error?.response?.data?.message || error?.message || "Failed to create notification. Check logs for details.",
    }
  }
}

export async function getTemplates() {
  try {
    console.log('Fetching templates from backend...')
    const templates = await apiGet('/notifications/admin/templates')
    console.log('Templates fetched successfully:', templates)
    return templates
  } catch (error: any) {
    console.error("Error fetching templates:", error)
    console.error("Error details:", {
      message: error?.message,
      response: error?.response,
      cause: error?.cause
    })
    throw error
  }
}

