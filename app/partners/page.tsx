import AdminLayout from "@/components/layout/admin-layout"
import PartnersTableClient from "@/components/partners/partners-table-client"

export default async function PartnersPage() {
  return (
    <AdminLayout>
      <div className="p-6">
        <PartnersTableClient />
      </div>
    </AdminLayout>
  )
}

