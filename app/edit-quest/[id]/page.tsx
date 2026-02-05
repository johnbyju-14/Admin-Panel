"use client"

import { useEffect, useState } from "react"
import { useRouter, useParams } from "next/navigation"
import AdminLayout from "@/components/layout/admin-layout"
import CreateQuestFormV2 from "@/components/quests/create-quest-form-v2"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"
import { getQuestById } from "@/lib/quest-api"

export default function EditQuestPage() {
  const router = useRouter()
  const params = useParams()
  const questId = params.id as string
  
  const [quest, setQuest] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const loadQuest = async () => {
      try {
        const response = await getQuestById(questId)
        if (response.success && response.data) {
          setQuest(response.data)
        } else {
          toast.error("Quest not found")
          router.push("/quests")
        }
      } catch (error: any) {
        console.error("Failed to load quest:", error)
        toast.error(error.message || "Failed to load quest")
        router.push("/quests")
      } finally {
        setIsLoading(false)
      }
    }

    if (questId) {
      loadQuest()
    }
  }, [questId, router])

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center p-12">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading quest...</p>
          </div>
        </div>
      </AdminLayout>
    )
  }

  if (!quest) {
    return null
  }

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <h1 className="text-3xl font-bold mb-2">Edit Quest</h1>
            <p className="text-muted-foreground">
              Update quest details and configuration
            </p>
          </div>

          {/* Form */}
          <div className="bg-card border border-border rounded-xl p-6">
            <CreateQuestFormV2
              mode="edit"
              questId={questId}
              initialData={quest}
              onSuccess={() => {
                toast.success("Quest updated successfully!")
                router.push("/quests")
              }}
              onCancel={() => {
                router.back()
              }}
            />
          </div>
        </div>
      </div>
    </AdminLayout>
  )
}
