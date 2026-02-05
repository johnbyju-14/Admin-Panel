"use client"

import AdminLayout from "@/components/layout/admin-layout"
import QuestApprovalsClient from "@/components/quests/quest-approvals-client"

export default function QuestApprovalsPage() {
  return (
    <AdminLayout>
      <div className="p-6">
        <div className="mb-6">
          <h1 className="text-3xl font-bold mb-2">Pending Partner Quests</h1>
          <p className="text-muted-foreground">
            Review and approve partner-submitted quests before they go live.
          </p>
        </div>

        <QuestApprovalsClient />
      </div>
    </AdminLayout>
  )
}
// Cannot import '@/components/quest-approvals-client' as it does not exist.
// Provide a placeholder component to fix the error.

// function QuestApprovalsClient() {
//   return <div>Quest Approvals Client Component</div>;
// }

// export default function QuestApprovalsPage() {
//   return <QuestApprovalsClient />;
// }

