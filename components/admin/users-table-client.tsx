"use client"

import { useState, useMemo } from "react"
import ProfilePicture from "@/components/admin/profile-picture"
import { banUser, unbanUser, promoteToAdmin } from "@/lib/users-api"
import { toast } from "sonner"

function formatDate(date?: Date | null) {
  return date ? date.toLocaleString() : "—"
}

function formatNullable(value?: string | null) {
  return value && value.trim().length > 0 ? value : "—"
}

function formatBoolean(value?: boolean | null) {
  if (value === null || value === undefined) return "—"
  return value ? "Yes" : "No"
}

// Provider icons mapping
const getProviderIcon = (provider: string) => {
  const normalized = provider.toLowerCase()
  if (normalized.includes("google")) return "🔵"
  if (normalized.includes("telegram")) return "✈️"
  if (normalized.includes("twitter")) return "🐦"
  if (normalized.includes("facebook")) return "📘"
  if (normalized.includes("discord")) return "💬"
  return "👤"
}

interface UsersTableClientProps {
  users: any[]
  providerStats: Record<string, number>
  onUserUpdate?: () => void
}

export default function UsersTableClient({ users, providerStats, onUserUpdate }: UsersTableClientProps) {
  const [selectedProvider, setSelectedProvider] = useState<string>("all")
  const [banModalOpen, setBanModalOpen] = useState(false)
  const [promoteModalOpen, setPromoteModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<any>(null)
  const [banReason, setBanReason] = useState("")
  const [isProcessing, setIsProcessing] = useState(false)

  // Filter users based on selected provider
  const filteredUsers = useMemo(() => {
    if (selectedProvider === "all") return users
    return users.filter((user) => 
      user.providers?.some((p: any) => p.provider === selectedProvider)
    )
  }, [users, selectedProvider])

  // Get unique providers and sort by count
  const providers = useMemo(() => {
    const providerList = Object.entries(providerStats)
      .map(([name, count]) => ({
        name,
        count,
        icon: getProviderIcon(name),
      }))
      .sort((a, b) => b.count - a.count)

    return [
      { name: "all", count: users.length, icon: "🌐" },
      ...providerList,
    ]
  }, [providerStats, users.length])

  const handleBanClick = (user: any) => {
    setSelectedUser(user)
    setBanReason("")
    setBanModalOpen(true)
  }

  const handleBanConfirm = async () => {
    if (!selectedUser) return

    setIsProcessing(true)
    try {
      await banUser(selectedUser.id, banReason)
      toast.success(`User ${selectedUser.profile?.username || 'user'} has been banned`)
      setBanModalOpen(false)
      setSelectedUser(null)
      setBanReason("")
      if (onUserUpdate) onUserUpdate()
    } catch (error: any) {
      toast.error(error.message || 'Failed to ban user')
    } finally {
      setIsProcessing(false)
    }
  }

  const handleUnbanClick = async (user: any) => {
    if (!confirm(`Are you sure you want to unban ${user.profile?.username || 'this user'}?`)) {
      return
    }

    setIsProcessing(true)
    try {
      await unbanUser(user.id)
      toast.success(`User ${user.profile?.username || 'user'} has been unbanned`)
      if (onUserUpdate) onUserUpdate()
    } catch (error: any) {
      toast.error(error.message || 'Failed to unban user')
    } finally {
      setIsProcessing(false)
    }
  }

  const handlePromoteClick = (user: any) => {
    setSelectedUser(user)
    setPromoteModalOpen(true)
  }

  const handlePromoteConfirm = async () => {
    if (!selectedUser) return

    setIsProcessing(true)
    try {
      await promoteToAdmin(selectedUser.id)
      toast.success(`User ${selectedUser.profile?.username || 'user'} has been promoted to admin`)
      setPromoteModalOpen(false)
      setSelectedUser(null)
      if (onUserUpdate) onUserUpdate()
    } catch (error: any) {
      toast.error(error.message || 'Failed to promote user')
    } finally {
      setIsProcessing(false)
    }
  }

  return (
    <div className="w-full space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">All Users</h1>
        <p className="text-muted-foreground">
          View every user record in the system, including contact details and reward balances.
        </p>
      </div>

      {/* Provider Filter */}
      <div className="bg-card border border-border rounded-xl p-6">
        <h2 className="text-lg font-semibold mb-4">Filter by Provider</h2>
        <div className="flex flex-wrap gap-3">
          {providers.map((provider) => (
            <button
              key={provider.name}
              onClick={() => setSelectedProvider(provider.name)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-all ${
                selectedProvider === provider.name
                  ? "bg-blue-500/20 border-blue-500 text-blue-400"
                  : "bg-muted border-border hover:bg-muted/80"
              }`}
            >
              <span className="text-xl">{provider.icon}</span>
              <span className="font-medium capitalize">
                {provider.name === "all" ? "All" : provider.name}
              </span>
              <span className="text-xs bg-background/50 px-2 py-0.5 rounded">
                {provider.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border">
          <p className="text-sm text-muted-foreground">
            Showing <span className="font-semibold text-foreground">{filteredUsers.length}</span>{" "}
            {selectedProvider === "all" ? "users" : `${selectedProvider} users`}
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-muted/50">
                <th className="text-left py-3 px-6 font-semibold text-muted-foreground">USER</th>
                <th className="text-left py-3 px-6 font-semibold text-muted-foreground">USERNAME</th>
                <th className="text-left py-3 px-6 font-semibold text-muted-foreground">EMAIL</th>
                <th className="text-left py-3 px-6 font-semibold text-muted-foreground">PROVIDERS</th>
                <th className="text-left py-3 px-6 font-semibold text-muted-foreground">ROLE</th>
                <th className="text-left py-3 px-6 font-semibold text-muted-foreground">STATUS</th>
                <th className="text-left py-3 px-6 font-semibold text-muted-foreground">SESSIONS</th>
                <th className="text-left py-3 px-6 font-semibold text-muted-foreground">QUESTS</th>
                <th className="text-left py-3 px-6 font-semibold text-muted-foreground">CREATED</th>
                <th className="text-left py-3 px-6 font-semibold text-muted-foreground">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-10 text-center text-muted-foreground">
                    No users found.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((user: any) => {
                  const primaryEmail = user.providers?.find((p: any) => p.email)?.email
                  const displayName = user.profile?.displayName || user.profile?.username || "Anonymous"
                  
                  return (
                    <tr key={user.id} className="border-b border-border hover:bg-muted/40 transition-colors">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <ProfilePicture 
                            src={user.profile?.avatarUrl} 
                            name={displayName} 
                            size={40} 
                          />
                          <div>
                            <div className="font-medium">{displayName}</div>
                            <div className="text-xs text-muted-foreground">{user.id.slice(0, 8)}...</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className="font-mono text-sm">{user.profile?.username || "—"}</span>
                      </td>
                      <td className="py-4 px-6">{formatNullable(primaryEmail)}</td>
                      <td className="py-4 px-6">
                        <div className="flex flex-wrap gap-1">
                          {user.providers?.map((provider: any, idx: number) => (
                            <span 
                              key={idx}
                              className="flex items-center gap-1 px-2 py-1 bg-muted rounded text-xs"
                            >
                              <span className="text-sm">{getProviderIcon(provider.provider)}</span>
                              {provider.provider}
                            </span>
                          )) || "—"}
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          user.role === 'ADMIN' 
                            ? 'bg-purple-500/20 text-purple-400' 
                            : user.role === 'PARTNER'
                            ? 'bg-blue-500/20 text-blue-400'
                            : 'bg-gray-500/20 text-gray-400'
                        }`}>
                          {user.role}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          user.status === 'ACTIVE' 
                            ? 'bg-green-500/20 text-green-400' 
                            : user.status === 'BLOCKED'
                            ? 'bg-red-500/20 text-red-400'
                            : 'bg-gray-500/20 text-gray-400'
                        }`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2 py-1 bg-muted rounded text-xs">
                          {user._count?.sessions || 0}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <span className="px-2 py-1 bg-muted rounded text-xs">
                          {user._count?.userQuests || 0}
                        </span>
                      </td>
                      <td className="py-4 px-6 text-muted-foreground text-xs">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-4 px-6">
                        {user.status === 'DELETED' ? (
                          <span className="text-xs text-muted-foreground">No actions</span>
                        ) : (
                          <div className="flex gap-2">
                            {user.status === 'BLOCKED' ? (
                              <button
                                onClick={() => handleUnbanClick(user)}
                                disabled={isProcessing}
                                className="px-3 py-1 bg-green-500/20 text-green-400 rounded text-xs hover:bg-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                              >
                                Unban
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={() => handleBanClick(user)}
                                  disabled={isProcessing || user.role === 'ADMIN'}
                                  className="px-3 py-1 bg-red-500/20 text-red-400 rounded text-xs hover:bg-red-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                  Ban
                                </button>
                                {user.role !== 'ADMIN' && (
                                  <button
                                    onClick={() => handlePromoteClick(user)}
                                    disabled={isProcessing}
                                    className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded text-xs hover:bg-purple-500/30 disabled:opacity-50 disabled:cursor-not-allowed"
                                  >
                                    Promote
                                  </button>
                                )}
                              </>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ban Confirmation Modal */}
      {banModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Ban User</h3>
            <p className="text-muted-foreground mb-4">
              Are you sure you want to ban <strong>{selectedUser.profile?.username || 'this user'}</strong>?
              This will immediately revoke all their active sessions.
            </p>
            
            <div className="mb-4">
              <label className="block text-sm font-medium mb-2">
                Reason (optional)
              </label>
              <textarea
                value={banReason}
                onChange={(e) => setBanReason(e.target.value)}
                placeholder="Enter reason for ban..."
                rows={3}
                className="w-full px-3 py-2 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500"
              />
            </div>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setBanModalOpen(false)
                  setSelectedUser(null)
                  setBanReason("")
                }}
                disabled={isProcessing}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleBanConfirm}
                disabled={isProcessing}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:opacity-50"
              >
                {isProcessing ? 'Banning...' : 'Ban User'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Promote Confirmation Modal */}
      {promoteModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-card border border-border rounded-xl p-6 max-w-md w-full mx-4">
            <h3 className="text-xl font-bold mb-4">Promote to Admin</h3>
            <p className="text-muted-foreground mb-4">
              Are you sure you want to promote <strong>{selectedUser.profile?.username || 'this user'}</strong> to admin?
            </p>
            <p className="text-sm text-yellow-500/80 mb-4">
              ⚠️ This will grant them full administrative access to the platform.
            </p>

            <div className="flex gap-3 justify-end">
              <button
                onClick={() => {
                  setPromoteModalOpen(false)
                  setSelectedUser(null)
                }}
                disabled={isProcessing}
                className="px-4 py-2 border border-border rounded-lg hover:bg-muted disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handlePromoteConfirm}
                disabled={isProcessing}
                className="px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:opacity-50"
              >
                {isProcessing ? 'Promoting...' : 'Promote to Admin'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}



