"use client"

import { useState, useEffect } from "react"
import { CheckCircle, XCircle, Pause, Eye, Loader2, X } from "lucide-react"
import {
  listPartners,
  approvePartner,
  rejectPartner,
  suspendPartner,
  getPartnerDetails,
  type PartnerApplication,
} from "@/lib/partner-api"

export default function PartnersTableClient() {
  const [partners, setPartners] = useState<PartnerApplication[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected" | "suspended">("all")
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [selectedPartner, setSelectedPartner] = useState<PartnerApplication | null>(null)
  const [showDetails, setShowDetails] = useState(false)

  // Helper function to extract userId from partner (handles both string and populated object)
  const getUserId = (partner: PartnerApplication): string => {
    if (typeof partner.userId === 'string') {
      return partner.userId
    }
    // Handle populated user object
    const userId = (partner.userId as any)?._id || (partner.userId as any)?.id
    if (userId && typeof userId === 'string') {
      return userId
    }
    // Fallback: try to get from _id if userId is not available
    return partner._id || ''
  }

  useEffect(() => {
    fetchPartners()
  }, [filter])

  const fetchPartners = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await listPartners({
        status: filter === "all" ? undefined : filter,
        page: 1,
        limit: 100,
      })
      setPartners(response.data || [])
    } catch (err: any) {
      console.error("Error fetching partners:", err)
      setError(err.message || "Failed to load partners")
      setPartners([])
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (partner: PartnerApplication) => {
    const isRestoring = partner.status === "suspended"
    const message = isRestoring 
      ? "Are you sure you want to restore this suspended partner?"
      : "Are you sure you want to approve this partner?"
    
    if (!confirm(message)) return

    const userId = getUserId(partner)
    
    if (!userId) {
      console.error("Invalid userId:", partner.userId)
      alert("Invalid user ID. Please refresh the page and try again.")
      return
    }

    try {
      setActionLoading(userId)
      await approvePartner(userId)
      await fetchPartners()
      alert(isRestoring 
        ? "Partner restored successfully!" 
        : "Partner approved successfully!")
    } catch (err: any) {
      console.error("Error approving partner:", err)
      alert(err.message || "Failed to approve partner")
    } finally {
      setActionLoading(null)
    }
  }

  const handleReject = async (partner: PartnerApplication) => {
    const reason = prompt("Please provide a reason for rejection:")
    if (!reason) return

    const userId = getUserId(partner)
    
    if (!userId) {
      console.error("Invalid userId:", partner.userId)
      alert("Invalid user ID. Please refresh the page and try again.")
      return
    }

    try {
      setActionLoading(userId)
      await rejectPartner(userId, reason)
      await fetchPartners()
      alert("Partner rejected successfully!")
    } catch (err: any) {
      console.error("Error rejecting partner:", err)
      alert(err.message || "Failed to reject partner")
    } finally {
      setActionLoading(null)
    }
  }

  const handleSuspend = async (partner: PartnerApplication) => {
    const reason = prompt("Please provide a reason for suspension:")
    if (!reason) return

    const userId = getUserId(partner)
    
    if (!userId) {
      console.error("Invalid userId:", partner.userId)
      alert("Invalid user ID. Please refresh the page and try again.")
      return
    }

    try {
      setActionLoading(userId)
      await suspendPartner(userId, reason)
      await fetchPartners()
      alert("Partner suspended successfully!")
    } catch (err: any) {
      console.error("Error suspending partner:", err)
      alert(err.message || "Failed to suspend partner")
    } finally {
      setActionLoading(null)
    }
  }

  const handleViewDetails = async (partner: PartnerApplication) => {
    try {
      const userId = getUserId(partner)
      
      if (!userId) {
        console.error("Invalid userId:", partner.userId)
        alert("Invalid user ID. Please refresh the page and try again.")
        return
      }

      setActionLoading(userId)
      const details = await getPartnerDetails(userId)
      setSelectedPartner(details.partnerProfile)
      setShowDetails(true)
    } catch (err: any) {
      console.error("Error fetching partner details:", err)
      alert(err.message || "Failed to fetch partner details")
    } finally {
      setActionLoading(null)
    }
  }

  const getStatusBadge = (status: string) => {
    const config = {
      pending: { color: "bg-yellow-500/20 text-yellow-400 border-yellow-500/50", label: "Pending" },
      approved: { color: "bg-green-500/20 text-green-400 border-green-500/50", label: "Approved" },
      rejected: { color: "bg-red-500/20 text-red-400 border-red-500/50", label: "Rejected" },
      suspended: { color: "bg-orange-500/20 text-orange-400 border-orange-500/50", label: "Suspended" },
    }
    const statusConfig = config[status as keyof typeof config] || config.pending
    return (
      <span className={`px-2 py-1 rounded text-xs font-semibold border ${statusConfig.color}`}>
        {statusConfig.label}
      </span>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold mb-2">Partner Management</h1>
        <p className="text-muted-foreground">Manage partner applications and approvals</p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {(["all", "pending", "approved", "rejected", "suspended"] as const).map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              filter === status
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Error Message */}
      {error && (
        <div className="bg-red-500/20 border border-red-500/50 rounded-lg p-4">
          <p className="text-red-400">{error}</p>
        </div>
      )}

      {/* Loading State */}
      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
          <span className="ml-3 text-muted-foreground">Loading partners...</span>
        </div>
      ) : partners.length === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground">No partners found</p>
        </div>
      ) : (
        <>
          {/* Partners Table */}
          <div className="bg-card border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Company</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Contact</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Partner ID</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Status</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Applied</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {partners.map((partner) => (
                    <tr key={partner._id} className="border-t hover:bg-muted/50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {partner.logo && (
                            <img src={partner.logo} alt={partner.companyName} className="w-10 h-10 rounded" />
                          )}
                          <div>
                            <p className="font-medium">{partner.companyName}</p>
                            {partner.description && (
                              <p className="text-xs text-muted-foreground line-clamp-1">{partner.description}</p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm">{partner.contactEmail}</p>
                        {partner.website && (
                          <a
                            href={partner.website}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-primary hover:underline"
                          >
                            {partner.website}
                          </a>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-mono text-muted-foreground">{partner.partnerId}</p>
                      </td>
                      <td className="px-4 py-3">{getStatusBadge(partner.status)}</td>
                      <td className="px-4 py-3">
                        <p className="text-sm text-muted-foreground">
                          {new Date(partner.createdAt).toLocaleDateString()}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleViewDetails(partner)}
                            disabled={actionLoading === getUserId(partner)}
                            className="p-2 hover:bg-muted rounded transition-colors"
                            title="View Details"
                          >
                            <Eye size={16} />
                          </button>
                          {partner.status === "pending" && (
                            <>
                              <button
                                onClick={() => handleApprove(partner)}
                                disabled={actionLoading === getUserId(partner)}
                                className="p-2 hover:bg-green-500/20 rounded transition-colors text-green-400"
                                title="Approve"
                              >
                                {actionLoading === getUserId(partner) ? (
                                  <Loader2 size={16} className="animate-spin" />
                                ) : (
                                  <CheckCircle size={16} />
                                )}
                              </button>
                              <button
                                onClick={() => handleReject(partner)}
                                disabled={actionLoading === getUserId(partner)}
                                className="p-2 hover:bg-red-500/20 rounded transition-colors text-red-400"
                                title="Reject"
                              >
                                {actionLoading === getUserId(partner) ? (
                                  <Loader2 size={16} className="animate-spin" />
                                ) : (
                                  <XCircle size={16} />
                                )}
                              </button>
                            </>
                          )}
                          {partner.status === "approved" && (
                            <button
                              onClick={() => handleSuspend(partner)}
                              disabled={actionLoading === getUserId(partner)}
                              className="p-2 hover:bg-orange-500/20 rounded transition-colors text-orange-400"
                              title="Suspend"
                            >
                              {actionLoading === getUserId(partner) ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <Pause size={16} />
                              )}
                            </button>
                          )}
                          {partner.status === "suspended" && (
                            <button
                              onClick={() => handleApprove(partner)}
                              disabled={actionLoading === getUserId(partner)}
                              className="p-2 hover:bg-green-500/20 rounded transition-colors text-green-400"
                              title="Restore Partner"
                            >
                              {actionLoading === getUserId(partner) ? (
                                <Loader2 size={16} className="animate-spin" />
                              ) : (
                                <CheckCircle size={16} />
                              )}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Partner Details Modal */}
          {showDetails && selectedPartner && (
            <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
              <div className="bg-card border rounded-lg max-w-2xl w-full max-h-[90vh] overflow-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-2xl font-bold">Partner Details</h2>
                    <button
                      onClick={() => {
                        setShowDetails(false)
                        setSelectedPartner(null)
                      }}
                      className="p-2 hover:bg-muted rounded"
                    >
                      <X size={20} />
                    </button>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold mb-2">Company Information</h3>
                      <div className="bg-muted p-4 rounded-lg space-y-2">
                        <div>
                          <p className="text-sm text-muted-foreground">Company Name</p>
                          <p className="font-medium">{selectedPartner.companyName}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Contact Email</p>
                          <p className="font-medium">{selectedPartner.contactEmail}</p>
                        </div>
                        {selectedPartner.website && (
                          <div>
                            <p className="text-sm text-muted-foreground">Website</p>
                            <a
                              href={selectedPartner.website}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-primary hover:underline"
                            >
                              {selectedPartner.website}
                            </a>
                          </div>
                        )}
                        {selectedPartner.description && (
                          <div>
                            <p className="text-sm text-muted-foreground">Description</p>
                            <p className="font-medium">{selectedPartner.description}</p>
                          </div>
                        )}
                        {selectedPartner.logo && (
                          <div>
                            <p className="text-sm text-muted-foreground mb-2">Logo</p>
                            <img src={selectedPartner.logo} alt="Logo" className="w-32 h-32 object-contain rounded" />
                          </div>
                        )}
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold mb-2">Status Information</h3>
                      <div className="bg-muted p-4 rounded-lg space-y-2">
                        <div>
                          <p className="text-sm text-muted-foreground">Status</p>
                          {getStatusBadge(selectedPartner.status)}
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Partner ID</p>
                          <p className="font-mono text-sm">{selectedPartner.partnerId}</p>
                        </div>
                        {selectedPartner.approvedAt && (
                          <div>
                            <p className="text-sm text-muted-foreground">Approved At</p>
                            <p className="font-medium">
                              {new Date(selectedPartner.approvedAt).toLocaleString()}
                            </p>
                          </div>
                        )}
                        {selectedPartner.rejectedAt && (
                          <div>
                            <p className="text-sm text-muted-foreground">Rejected At</p>
                            <p className="font-medium">
                              {new Date(selectedPartner.rejectedAt).toLocaleString()}
                            </p>
                            {selectedPartner.rejectionReason && (
                              <div className="mt-2">
                                <p className="text-sm text-muted-foreground">Rejection Reason</p>
                                <p className="font-medium text-red-400">{selectedPartner.rejectionReason}</p>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  )
}

