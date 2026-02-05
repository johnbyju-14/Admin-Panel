"use client"

import { useEffect, useState } from "react"
import { apiGet } from "@/lib/api-helper"

interface Template {
  id: string
  key: string
  title: string
  message: string
  duration: number
  durationType: string
  priority: string
  isActive: boolean
  createdAt: string
}

export default function TemplatesList() {
  const [templates, setTemplates] = useState<Template[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  // Expose refresh function to parent
  useEffect(() => {
    const handleRefresh = () => setRefreshKey(prev => prev + 1)
    window.addEventListener('refreshTemplates', handleRefresh)
    return () => window.removeEventListener('refreshTemplates', handleRefresh)
  }, [])

  useEffect(() => {
    async function fetchTemplates() {
      try {
        setLoading(true)
        // Call backend API directly from client with credentials
        const response = await apiGet('/notifications/admin/templates')
        // Extract data array from paginated response
        setTemplates(Array.isArray(response?.data) ? response.data : [])
        setError(null)
      } catch (err: any) {
        console.error("Error fetching templates:", err)
        // Handle authentication errors gracefully
        if (err?.message === "Authentication failed") {
          setError("Please login to view templates")
        } else {
          setError(err?.message || "Failed to load templates")
        }
      } finally {
        setLoading(false)
      }
    }

    fetchTemplates()
  }, [refreshKey])

  const formatDuration = (duration: number, type: string) => {
    const typeLabel = type.toLowerCase().replace(/s$/, '')
    return `${duration} ${typeLabel}${duration !== 1 ? 's' : ''}`
  }

  const getPriorityColor = (priority: string) => {
    switch (priority.toUpperCase()) {
      case 'CRITICAL':
        return 'bg-red-500/10 text-red-400 border-red-500/40'
      case 'HIGH':
        return 'bg-orange-500/10 text-orange-400 border-orange-500/40'
      case 'NORMAL':
      default:
        return 'bg-blue-500/10 text-blue-400 border-blue-500/40'
    }
  }

  if (loading) {
    return (
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <div className="flex items-center justify-center py-8">
          <div className="text-muted-foreground">Loading templates...</div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-400">
          {error}
        </div>
      </div>
    )
  }

  if (templates.length === 0) {
    return (
      <div className="bg-card border border-border rounded-xl p-6 shadow-sm">
        <div className="text-center py-8 text-muted-foreground">
          No templates created yet. Create your first template above.
        </div>
      </div>
    )
  }

  return (
    <div className="bg-card border border-border rounded-xl p-6 shadow-sm space-y-5">
      <div className="space-y-1">
        <h2 className="text-2xl font-semibold">Existing Templates</h2>
        <p className="text-sm text-muted-foreground">
          {templates.length} template{templates.length !== 1 ? 's' : ''} available for use in code
        </p>
      </div>

      <div className="space-y-3">
        {templates.map((template) => (
          <div
            key={template.id}
            className="rounded-lg border border-border bg-background p-4 space-y-3"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <code className="text-sm font-mono font-semibold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded">
                    {template.key}
                  </code>
                  <span className={`text-xs px-2 py-0.5 rounded border ${getPriorityColor(template.priority)}`}>
                    {template.priority}
                  </span>
                  {!template.isActive && (
                    <span className="text-xs px-2 py-0.5 rounded border border-gray-500/40 bg-gray-500/10 text-gray-400">
                      Inactive
                    </span>
                  )}
                </div>
                <h3 className="font-medium text-foreground">{template.title}</h3>
                <p className="text-sm text-muted-foreground">{template.message}</p>
              </div>
              <div className="text-right text-xs text-muted-foreground">
                <div>Expires: {formatDuration(template.duration, template.durationType)}</div>
                <div className="mt-1">
                  Created: {new Date(template.createdAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-border">
              <p className="text-xs text-muted-foreground">
                <span className="font-medium text-foreground">Usage:</span>{' '}
                <code className="text-xs font-mono bg-muted px-1.5 py-0.5 rounded">
                  await notificationsService.sendFromTemplate('{template.key}', userId)
                </code>
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
