"use client"

import { useRouter } from "next/navigation"
import AdminLayout from "@/components/layout/admin-layout"
import CreateSocialQuestForm from "@/components/quests/create-social-quest-form"
import { toast } from "sonner"
import { ArrowLeft } from "lucide-react"

export default function CreateSocialQuestPage() {
  const router = useRouter()

  return (
    <AdminLayout>
      <div className="p-8">
        <div className="max-w-screen-xl mx-auto">
          {/* Header */}
          <div className="mb-8">
            <button
              onClick={() => router.back()}
              className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition mb-4"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
            <h1 className="text-3xl font-bold mb-2">Create Social Quest</h1>
            <p className="text-muted-foreground">
              Create a new social media community quest for users
            </p>
          </div>

          {/* Form */}
          <div className="bg-card border border-border rounded-xl p-6">
            <CreateSocialQuestForm
              onSuccess={() => {
                toast.success("Social quest created successfully!")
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
