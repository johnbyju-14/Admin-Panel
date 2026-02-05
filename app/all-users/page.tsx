"use client"

import { useEffect, useState } from "react"
import { getAllUsers, getProviderStats, User, ProviderStats } from "@/lib/users-api"
import AdminLayout from "@/components/layout/admin-layout"
import UsersTableClient from "@/components/admin/users-table-client"
import { toast } from "sonner"

export default function AllUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [providerStats, setProviderStats] = useState<ProviderStats>({})
  const [isLoading, setIsLoading] = useState(true)
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [total, setTotal] = useState(0)
  const ITEMS_PER_PAGE = 50

  const loadData = async (page: number = 1) => {
    setIsLoading(true)
    try {
      const [usersResponse, statsResponse] = await Promise.all([
        getAllUsers({ page, limit: ITEMS_PER_PAGE }),
        getProviderStats(),
      ])

      if (usersResponse.success) {
        setUsers(usersResponse.data)
        setTotal(usersResponse.meta.total)
        setTotalPages(usersResponse.meta.totalPages)
        setCurrentPage(page)
      }
      
      if (statsResponse.success) {
        setProviderStats(statsResponse.data)
      }
    } catch (error: any) {
      console.error('Failed to load users:', error)
      toast.error(error.message || 'Failed to load users')
    } finally {
      setIsLoading(false)
    }
  }

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      loadData(newPage)
    }
  }

  useEffect(() => {
    loadData(1)
  }, [])

  if (isLoading) {
    return (
      <AdminLayout>
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-muted-foreground border-t-foreground rounded-full animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading users...</p>
          </div>
        </div>
      </AdminLayout>
    )
  }

  return (
    <AdminLayout>
      <div className="p-6">
        <UsersTableClient 
          users={users} 
          providerStats={providerStats}
          onUserUpdate={() => loadData(currentPage)}
        />
        
        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between bg-card border border-border rounded-lg p-4">
            <div className="text-sm text-muted-foreground">
              Showing <span className="font-medium text-foreground">{users.length}</span> of{' '}
              <span className="font-medium text-foreground">{total}</span> users
              {' '}(Page {currentPage} of {totalPages})
            </div>
            
            <div className="flex items-center gap-2">
              <button
                onClick={() => handlePageChange(1)}
                disabled={currentPage === 1}
                className="px-3 py-2 border border-border rounded-lg hover:bg-muted transition disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
              >
                First
              </button>
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-2 border border-border rounded-lg hover:bg-muted transition disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
              >
                Previous
              </button>
              
              <div className="flex items-center gap-1">
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum
                  if (totalPages <= 5) {
                    pageNum = i + 1
                  } else if (currentPage <= 3) {
                    pageNum = i + 1
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i
                  } else {
                    pageNum = currentPage - 2 + i
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      className={`w-10 h-10 rounded-lg transition font-medium ${
                        currentPage === pageNum
                          ? 'bg-primary text-primary-foreground'
                          : 'border border-border hover:bg-muted'
                      }`}
                    >
                      {pageNum}
                    </button>
                  )
                })}
              </div>
              
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-2 border border-border rounded-lg hover:bg-muted transition disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
              >
                Next
              </button>
              <button
                onClick={() => handlePageChange(totalPages)}
                disabled={currentPage === totalPages}
                className="px-3 py-2 border border-border rounded-lg hover:bg-muted transition disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium"
              >
                Last
              </button>
            </div>
          </div>
        )}
      </div>
    </AdminLayout>
  )
}
