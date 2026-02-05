"use client"

import { useRouter } from "next/navigation"
import AdminLayout from "@/components/layout/admin-layout"
import SendNotificationForm from "@/components/notifications/send-notification-form"
import CreateTemplateForm from "@/components/notifications/create-template-form"
import TemplatesList from "@/components/notifications/templates-list"
import { ArrowLeft } from "lucide-react"

export default function NotificationsPage() {
  const router = useRouter()

  return (
    <AdminLayout>
      <div className="p-6">
        <div className="max-w-5xl mx-auto space-y-6">
          <div>
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <h1 className="text-3xl font-bold mb-2">Notifications</h1>
            <p className="text-muted-foreground">
              Send broadcast messages to all users and create reusable notification templates.
            </p>
          </div>

          <SendNotificationForm />

          <CreateTemplateForm />

          <TemplatesList />

          <div className="rounded-xl border border-dashed border-border p-6 text-sm text-muted-foreground">
            <p className="font-semibold text-foreground mb-2">📋 Important Notes</p>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong>Broadcast Notifications:</strong> Sent to ALL active users via Server-Sent Events (SSE). 
                Fan-out happens asynchronously (every 5 minutes via cron job).
              </li>
              <li>
                <strong>Templates:</strong> Create reusable templates that can be triggered from code with one line:
                <code className="mx-1 text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                  sendFromTemplate('TEMPLATE_KEY', userId)
                </code>
              </li>
              <li>
                <strong>Priority Levels:</strong> Normal (regular), High (important), Critical (urgent system alerts)
              </li>
              <li>
                <strong>Duration:</strong> Notifications automatically expire based on the duration you set
              </li>
              <li>Keep titles under 200 characters and messages under 1000 characters</li>
            </ul>
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
