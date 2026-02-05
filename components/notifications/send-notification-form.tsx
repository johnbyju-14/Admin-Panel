"use client"

import { useState, useEffect } from "react"
import { apiPost } from "@/lib/api-helper"

const SUCCESS_MESSAGE_DURATION_MS = 4000

const priorityOptions = [
  { label: "Normal", value: "Normal" },
  { label: "High", value: "High" },
  { label: "Critical", value: "Critical" },
]

const categoryOptions = [
  { label: "Quests", value: "Quests" },
  { label: "Games", value: "Games" },
  { label: "Others", value: "Others" },
]

type FormState = {
  status: "idle" | "success" | "error"
  message: string
}

export default function SendNotificationForm() {
  const [state, setState] = useState<FormState>({ status: "idle", message: "" })
  const [pending, setPending] = useState(false)

  useEffect(() => {
    if (state.status !== "success") return
    const timer = setTimeout(() => {
      setState({ status: "idle", message: "" })
    }, SUCCESS_MESSAGE_DURATION_MS)
    return () => clearTimeout(timer)
  }, [state.status])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setState({ status: "idle", message: "" })

    const form = e.currentTarget // Save reference before async
    const formData = new FormData(form)
    const title = formData.get("title")?.toString().trim() ?? ""
    const message = formData.get("message")?.toString().trim() ?? ""
    const duration = Number(formData.get("duration")?.toString() ?? "48")
    const durationType = formData.get("durationType")?.toString() || "hours"
    const link = formData.get("link")?.toString().trim() ?? ""
    const priority = formData.get("priority")?.toString() || "Normal"
    const category = formData.get("category")?.toString() || "Others"

    if (!title || !message) {
      setState({ status: "error", message: "Title and message are required." })
      return
    }

    if (!Number.isFinite(duration) || duration <= 0) {
      setState({ status: "error", message: "Duration must be a positive number." })
      return
    }

    setPending(true)
    try {
      const payload = {
        title,
        message,
        duration,
        durationType: durationType.toUpperCase(),
        priority: priority.toUpperCase(),
        category: category.toUpperCase(),
        ...(link && { link }),
      }

      console.log('Sending broadcast notification payload:', payload)
      await apiPost('/notifications/admin/broadcast', payload, false)

      setState({
        status: "success",
        message: "Broadcast notification created successfully. It will be delivered to all users.",
      })
      form.reset()
    } catch (error: any) {
      console.error("Notification service error:", error)
      setState({
        status: "error",
        message: error?.response?.data?.message || error?.message || "Failed to create notification.",
      })
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-6">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold">Broadcast Notification</h2>
        <p className="text-sm text-muted-foreground">
          Send a platform-wide announcement. Notifications are relayed instantly to every connected client.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground" htmlFor="notification-title">
            Title
          </label>
          <input
            id="notification-title"
            name="title"
            type="text"
            placeholder="Maintenance window notice"
            className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground" htmlFor="notification-message">
            Message
          </label>
          <textarea
            id="notification-message"
            name="message"
            placeholder="We are deploying a new update at 18:00 UTC..."
            rows={5}
            className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground" htmlFor="notification-duration">
              Duration
            </label>
            <input
              id="notification-duration"
              name="duration"
              type="number"
              defaultValue="48"
              min="1"
              className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground" htmlFor="notification-duration-type">
              Duration Type
            </label>
            <select
              id="notification-duration-type"
              name="durationType"
              defaultValue="hours"
              className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="minutes">Minutes</option>
              <option value="hours">Hours</option>
              <option value="days">Days</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground" htmlFor="notification-priority">
              Priority
            </label>
            <select
              id="notification-priority"
              name="priority"
              defaultValue={priorityOptions[0]?.value}
              className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {priorityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground" htmlFor="notification-category">
              Category
            </label>
            <select
              id="notification-category"
              name="category"
              defaultValue={categoryOptions[2]?.value}
              className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categoryOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground" htmlFor="notification-link">
            Link (optional)
          </label>
          <input
            id="notification-link"
            name="link"
            type="url"
            placeholder="https://status.questsandgames.com"
            className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Sending..." : "Send notification"}
        </button>
      </form>

      {state.message && (
        <div
          className={`rounded-lg border px-4 py-3 text-sm ${
            state.status === "success"
              ? "border-green-500/40 bg-green-500/10 text-green-400"
              : "border-red-500/40 bg-red-500/10 text-red-400"
          }`}
        >
          {state.message}
        </div>
      )}
    </div>
  )
}

