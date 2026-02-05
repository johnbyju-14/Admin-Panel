"use client"

import AdminLayout from "@/components/layout/admin-layout"
import QuestVerificationsClient from "@/components/quests/quest-verifications-client"

export default function QuestVerificationsPage() {
  return (
    <AdminLayout>
      <div className="p-6">
        <QuestVerificationsClient />
      </div>
    </AdminLayout>
  )
}
