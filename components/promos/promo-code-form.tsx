"use client"

import { useState } from "react"
import { createPromo, PromoType } from "@/lib/promo-api"
import { toast } from "sonner"
import { Copy, Check } from "lucide-react"

interface PromoCodeFormProps {
  onSuccess?: (promoCode: string) => void
}

export default function PromoCodeForm({ onSuccess }: PromoCodeFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [generatedPromo, setGeneratedPromo] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const [formData, setFormData] = useState({
    tokenAmount: 1000,
    maxTotalClaims: 100,
    type: 'COMMON' as PromoType,
    expiresAt: '',
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      const payload: any = {
        tokenAmount: formData.tokenAmount,
        maxTotalClaims: formData.maxTotalClaims,
        type: formData.type,
      }

      // Add expiration date if provided
      if (formData.expiresAt) {
        payload.expiresAt = new Date(formData.expiresAt).toISOString()
      }

      const response = await createPromo(payload)

      if (response.success && response.data) {
        const promoCode = response.data.promoCode
        setGeneratedPromo(promoCode)
        toast.success(`Promo code created: ${promoCode}`)
        
        // Reset form
        setFormData({
          tokenAmount: 1000,
          maxTotalClaims: 100,
          type: 'COMMON',
          expiresAt: '',
        })
        
        if (onSuccess) {
          onSuccess(promoCode)
        }
      }
    } catch (error: any) {
      console.error('Failed to create promo code:', error)
      toast.error(error.message || 'Failed to create promo code')
    } finally {
      setIsSubmitting(false)
    }
  }

  const copyToClipboard = async () => {
    if (generatedPromo) {
      await navigator.clipboard.writeText(generatedPromo)
      setCopied(true)
      toast.success('Promo code copied to clipboard!')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  return (
    <div className="space-y-6">
      {/* Generated Promo Code Display */}
      {generatedPromo && (
        <div className="bg-green-50 dark:bg-green-950/20 border-2 border-green-500 rounded-xl p-6">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-bold text-green-900 dark:text-green-100">
              Promo Code Created Successfully!
            </h3>
            <button
              onClick={copyToClipboard}
              className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm font-medium"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Code
                </>
              )}
            </button>
          </div>
          <div className="bg-white dark:bg-gray-900 rounded-lg p-4 border border-green-300 dark:border-green-700">
            <p className="text-3xl font-mono font-bold text-center tracking-wider text-green-700 dark:text-green-300">
              {generatedPromo}
            </p>
          </div>
          <p className="text-sm text-green-800 dark:text-green-200 mt-3">
            Share this code with users. They can claim it to receive {formData.tokenAmount} tokens.
          </p>
        </div>
      )}

      {/* Create Promo Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Promo Type */}
        <div className="space-y-3">
          <label className="text-sm font-medium text-foreground">
            Promo Type <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-3 gap-3">
            {(['COMMON', 'UNIQUE', 'EARLY_USER'] as PromoType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setFormData({ ...formData, type })}
                className={`p-4 rounded-lg border-2 transition ${
                  formData.type === type
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground'
                }`}
              >
                <div className="font-semibold mb-1">
                  {type === 'EARLY_USER' ? 'Early User' : type.charAt(0) + type.slice(1).toLowerCase()}
                </div>
                <p className="text-xs text-muted-foreground">
                  {type === 'UNIQUE' && 'One claim globally'}
                  {type === 'COMMON' && 'Multiple users, once each'}
                  {type === 'EARLY_USER' && 'Beta testers only'}
                </p>
              </button>
            ))}
          </div>
        </div>

        {/* Token Amount */}
        <div className="space-y-2">
          <label htmlFor="tokenAmount" className="text-sm font-medium text-foreground">
            Token Amount <span className="text-red-500">*</span>
          </label>
          <input
            id="tokenAmount"
            type="number"
            min="1"
            value={formData.tokenAmount}
            onChange={(e) => setFormData({ ...formData, tokenAmount: Number(e.target.value) })}
            className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="1000"
            required
          />
          <p className="text-xs text-muted-foreground">
            Number of tokens each user will receive when claiming this promo
          </p>
        </div>

        {/* Max Claims */}
        <div className="space-y-2">
          <label htmlFor="maxClaims" className="text-sm font-medium text-foreground">
            Maximum Total Claims <span className="text-red-500">*</span>
          </label>
          <input
            id="maxClaims"
            type="number"
            min="1"
            value={formData.maxTotalClaims}
            onChange={(e) => setFormData({ ...formData, maxTotalClaims: Number(e.target.value) })}
            className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            placeholder="100"
            required
          />
          <p className="text-xs text-muted-foreground">
            {formData.type === 'UNIQUE' 
              ? 'For UNIQUE type, this should be 1 (only one person can claim)'
              : 'Maximum number of users who can claim this promo code'}
          </p>
        </div>

        {/* Expiration Date */}
        <div className="space-y-2">
          <label htmlFor="expiresAt" className="text-sm font-medium text-foreground">
            Expiration Date <span className="text-red-500">*</span>
          </label>
          <input
            id="expiresAt"
            type="datetime-local"
            value={formData.expiresAt}
            onChange={(e) => setFormData({ ...formData, expiresAt: e.target.value })}
            className="w-full rounded-lg border border-border bg-background px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
            required
          />
          <p className="text-xs text-muted-foreground">
            Promo code will become invalid after this date
          </p>
        </div>

        {/* Summary */}
        <div className="bg-muted/50 rounded-lg p-4 border border-border">
          <h4 className="font-semibold mb-3 text-sm">Summary</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Type:</span>
              <span className="font-medium">
                {formData.type === 'EARLY_USER' ? 'Early User' : formData.type}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tokens per claim:</span>
              <span className="font-medium">{formData.tokenAmount.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Max claims:</span>
              <span className="font-medium">{formData.maxTotalClaims.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total allocation:</span>
              <span className="font-bold text-primary">
                {(formData.tokenAmount * formData.maxTotalClaims).toLocaleString()} tokens
              </span>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-3 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isSubmitting ? 'Creating Promo Code...' : 'Create Promo Code'}
        </button>
      </form>

      {/* Info Box */}
      <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900 rounded-lg p-4">
        <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
          Promo Code Information
        </h4>
        <ul className="text-sm text-blue-800 dark:text-blue-200 space-y-1">
          <li>• <strong>Format:</strong> 12 random characters (e.g., 7K2M9PXRH3N2)</li>
          <li>• <strong>UNIQUE:</strong> Can be claimed only once globally (admin only)</li>
          <li>• <strong>COMMON:</strong> Multiple users can claim, once per user</li>
          <li>• <strong>EARLY_USER:</strong> Special codes for beta testers (admin only)</li>
          <li>• <strong>Admin codes:</strong> Tokens from platform (unlimited)</li>
          <li>• <strong>User codes:</strong> Tokens locked from user balance</li>
        </ul>
      </div>
    </div>
  )
}
