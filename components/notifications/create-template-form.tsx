"use client"

import { useState } from "react"
import { apiPost } from "@/lib/api-helper"
// Uses cookie-based authentication (cookies sent automatically)

type SubmitState = { status: "idle" | "success" | "error"; message: string }

const priorityOptions = [
  { label: "Normal", value: "Normal" },
  { label: "High", value: "High" },
  { label: "Critical", value: "Critical" },
]

export default function CreateTemplateForm() {
  const [state, setState] = useState<SubmitState>({ status: "idle", message: "" })
  const [pending, setPending] = useState(false)

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setState({ status: "idle", message: "" })

    const form = e.currentTarget // Save reference before async
    const formData = new FormData(form)
    const key = formData.get("key")?.toString().trim().toUpperCase() ?? ""
    const title = formData.get("title")?.toString().trim() ?? ""
    const message = formData.get("message")?.toString().trim() ?? ""
    const durationRaw = formData.get("duration")?.toString() ?? "7"
    const durationType = formData.get("durationType")?.toString() || "days"
    const priority = formData.get("priority")?.toString() || "Normal"
    const duration = Number(durationRaw)

    if (!key) return setState({ status: "error", message: "Key is required." })
    if (!title || !message)
      return setState({ status: "error", message: "Title and message are required." })
    if (!Number.isFinite(duration) || duration <= 0)
      return setState({ status: "error", message: "Duration must be a positive number." })

    setPending(true)
    try {
      // Use apiPost helper which handles encryption automatically
      // Backend endpoint: POST /notifications/admin/templates (BASE_URL already includes /api/)
      await apiPost('/notifications/admin/templates', {
        key,
        title,
        message,
        duration,
        durationType: durationType.toUpperCase(),
        priority: priority.toUpperCase(), // NORMAL, HIGH, CRITICAL
      }, false)

      setState({ status: "success", message: `Template "${key}" created successfully.` })
      form.reset()
      
      // Trigger templates list refresh
      window.dispatchEvent(new Event('refreshTemplates'))
    } catch (error: any) {
      console.error("Error creating template:", error)
      if (error?.response?.status === 409 || error?.status === 409) {
        setState({ status: "error", message: "Template key already exists. Use a different key." })
      } else {
        setState({
          status: "error",
          message: error?.response?.data?.message || error?.message || "Unexpected error while creating template.",
        })
      }
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold">Create Notification Template</h2>
        <p className="text-sm text-muted-foreground">
          Define reusable templates (e.g., LOGIN_TEMPLATE). Keys must be unique.
        </p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground" htmlFor="template-key">
            Template Key (unique)
          </label>
          <input
            id="template-key"
            name="key"
            type="text"
            placeholder="LOGIN_TEMPLATE"
            className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <p className="text-xs text-muted-foreground">
            Use uppercase with underscores (e.g., LOGIN_TEMPLATE, QUEST_COMPLETED)
          </p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground" htmlFor="template-title">
            Title
          </label>
          <input
            id="template-title"
            name="title"
            type="text"
            placeholder="Welcome Back!"
            className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-muted-foreground" htmlFor="template-message">
            Message
          </label>
          <textarea
            id="template-message"
            name="message"
            placeholder="You have successfully logged in to Quests & Games."
            rows={4}
            className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground" htmlFor="template-duration">
              Duration
            </label>
            <input
              id="template-duration"
              name="duration"
              type="number"
              defaultValue="7"
              min="1"
              className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground" htmlFor="template-duration-type">
              Duration Type
            </label>
            <select
              id="template-duration-type"
              name="durationType"
              defaultValue="days"
              className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="minutes">Minutes</option>
              <option value="hours">Hours</option>
              <option value="days">Days</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium text-muted-foreground" htmlFor="template-priority">
              Priority
            </label>
            <select
              id="template-priority"
              name="priority"
              defaultValue="Normal"
              className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {priorityOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Creating..." : "Create template"}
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


