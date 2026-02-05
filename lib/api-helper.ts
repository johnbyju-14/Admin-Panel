/**
 * Centralized API Helper Utilities
 * Similar to QuestAndGames-FE/src/Apis/api.js
 * Provides apiGetHelper and apiPostHelper with automatic auth handling
 * Supports encryption when ENABLE_ENCRYPTION is enabled
 */

import { getBackendUrl, isEncryptionEnabled } from './env-config'
import { encryptPayload, preparePayload } from './crypto-utils'
import { clearAdminStorage } from './local-storage'

const BASE_URL = getBackendUrl()

// Flag to prevent infinite refresh loops
let isRefreshing = false
let refreshPromise: Promise<boolean> | null = null
let refreshAttempts = 0
const MAX_REFRESH_ATTEMPTS = 3

// Routes that should NEVER be encrypted (matching backend SKIP_DECRYPTION_ROUTES)
const SKIP_ENCRYPTION_ROUTES = [
  '/crypto/public-key',
  '/health',
  '/',
  '/api/logout',
  '/api/logout-all',
  '/api/refresh-token',
  '/api/ProfileInfo',
  '/check-auth', // Admin auth check endpoint
]

// Routes that start with these prefixes should skip encryption
const SKIP_ENCRYPTION_PREFIXES = [
  '/webapp/auth/',
  '/auth/',
  '/admin/', // Admin endpoints don't need encryption (already auth-protected)
  '/games/admin', // Game admin endpoints
  '/notifications/admin', // Notification admin endpoints
]

/**
 * Check if route should skip encryption
 */
function shouldSkipEncryption(url: string): boolean {
  // Normalize URL (remove BASE_URL if present, ensure leading slash)
  let normalizedUrl = url
  if (url.startsWith('http')) {
    try {
      const urlObj = new URL(url)
      normalizedUrl = urlObj.pathname
    } catch {
      // If URL parsing fails, use as-is
    }
  }
  if (!normalizedUrl.startsWith('/')) {
    normalizedUrl = `/${normalizedUrl}`
  }

  // Check exact match routes
  if (SKIP_ENCRYPTION_ROUTES.includes(normalizedUrl)) {
    return true
  }

  // Check prefix matches
  if (SKIP_ENCRYPTION_PREFIXES.some(prefix => normalizedUrl.startsWith(prefix))) {
    return true
  }

  return false
}

export interface ApiError {
  message: string
  status?: number
  data?: any
  isOffline?: boolean
}

/**
 * NOTE: We use httpOnly cookies for authentication.
 * Tokens are NOT stored in localStorage for security.
 * Cookies are automatically sent with every request via credentials: 'include'
 */

/**
 * Check if user is online
 */
function isOnline(): boolean {
  if (typeof window === 'undefined') return true
  return navigator.onLine
}

/**
 * Handle API errors with user-friendly messages
 */
function handleApiError(error: any, suppressError?: boolean): never {
  const apiError: ApiError = {
    message: 'Something went wrong. Please try again later.',
    status: error?.response?.status || error?.status,
    data: error?.response?.data || error?.data,
  }

  // Check for offline error
  if (!isOnline() || error?.isOffline) {
    apiError.isOffline = true
    apiError.message = 'No internet connection. Please check your network.'
    throw apiError
  }

  // Extract error message from response
  if (error?.response?.data?.message) {
    apiError.message = error.response.data.message
  } else if (error?.message) {
    apiError.message = error.message
  }

  // Show error notification (if not suppressed)
  if (!suppressError && typeof window !== 'undefined') {
    // You can integrate with your notification system here
    console.error('API Error:', apiError)
    
    // Optional: Show toast notification
    // toast.error(apiError.message)
  }

  throw apiError
}

/**
 * Refresh access token using refresh token cookie
 * Returns true if refresh was successful, false otherwise
 * Uses a singleton pattern to prevent multiple simultaneous refresh attempts
 * 
 * NOTE: Tokens are stored in httpOnly cookies by the backend.
 * We don't need to manually handle tokens - they're automatically included in requests.
 */
async function refreshAccessToken(): Promise<boolean> {
  // If already refreshing, wait for the existing promise
  if (isRefreshing && refreshPromise) {
    return refreshPromise
  }

  // Check if we've exceeded max refresh attempts
  if (refreshAttempts >= MAX_REFRESH_ATTEMPTS) {
    console.warn('Max refresh attempts exceeded. Redirecting to login.')
    clearAdminStorage()
    if (typeof window !== 'undefined') {
      window.location.href = '/'
    }
    return false
  }

  // Set refreshing flag and create new promise
  isRefreshing = true
  refreshAttempts++
  
  refreshPromise = (async () => {
    try {
      const response = await fetch(`${BASE_URL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include', // Sends httpOnly cookies (refresh token) automatically
        // No Content-Type header or body needed - token comes from cookie
      })

      if (response.ok) {
        // Backend sets new access/refresh tokens as httpOnly cookies
        // We don't need to manually store anything
        refreshAttempts = 0 // Reset attempts on success
        return true
      }

      // Handle rate limit error (429)
      if (response.status === 429) {
        console.warn('Rate limit exceeded. Please wait before trying again.')
        const errorData = await response.json().catch(() => ({ message: 'Rate limit exceeded' }))
        console.error('Rate limit error:', errorData)
        // Don't redirect immediately, let user wait
        return false
      }

      // Refresh failed - clear any localStorage and redirect to login
      console.warn('Token refresh failed:', response.status)
      const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
      console.error('Refresh error details:', errorData)
      
      clearAdminStorage()
      if (typeof window !== 'undefined') {
        window.location.href = '/'
      }
      return false
    } catch (error) {
      console.error('Token refresh error:', error)
      clearAdminStorage()
      if (typeof window !== 'undefined') {
        window.location.href = '/'
      }
      return false
    } finally {
      // Reset refreshing state
      isRefreshing = false
      refreshPromise = null
    }
  })()

  return refreshPromise
}

/**
 * API GET Helper
 * Similar to QuestAndGames-FE apiGetHelper
 * 
 * @param method - HTTP method (GET, DELETE, etc.)
 * @param url - API endpoint (relative to BASE_URL)
 * @param suppressError - If true, don't show error notifications
 * @param isRetry - Internal flag to prevent infinite retry loops
 * @returns Promise with response data
 */
export async function apiGetHelper(
  method: 'GET' | 'DELETE' | 'HEAD' | 'OPTIONS',
  url: string,
  suppressError?: boolean,
  isRetry = false
): Promise<any> {
  try {
    if (!isOnline()) {
      const offlineError: ApiError = {
        message: 'No internet connection',
        isOffline: true,
      }
      throw offlineError
    }

    // Handle URL construction: remove trailing slash from BASE_URL and ensure leading slash on url
    const baseUrl = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL
    const urlPath = url.startsWith('/') ? url : `/${url}`
    const fullUrl = url.startsWith('http') ? url : `${baseUrl}${urlPath}`

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }

    // Note: No Authorization header needed - httpOnly cookies are sent automatically
    const response = await fetch(fullUrl, {
      method,
      headers,
      credentials: 'include', // Important: sends httpOnly cookies automatically
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
      
      // Handle 401 Unauthorized - try to refresh token
      if (response.status === 401 && !isRetry) {
        const refreshed = await refreshAccessToken()
        if (refreshed) {
          // Retry the request with new token (only once)
          return await apiGetHelper(method, url, suppressError, true)
        }
        // If refresh failed, refreshAccessToken already redirected to login
        throw new Error('Authentication failed')
      }
      
      const error: any = {
        response: {
          status: response.status,
          data: errorData,
        },
        message: errorData.message || `HTTP ${response.status}`,
      }
      throw error
    }

    return await response.json()
  } catch (error: any) {
    return handleApiError(error, suppressError)
  }
}

/**
 * API POST Helper
 * Similar to QuestAndGames-FE apiPostHelper
 * 
 * @param method - HTTP method (POST, PUT, PATCH)
 * @param url - API endpoint (relative to BASE_URL)
 * @param data - Request body data
 * @param suppressError - If true, don't show error notifications
 * @param isRetry - Internal flag to prevent infinite retry loops
 * @returns Promise with response data
 */
export async function apiPostHelper(
  method: 'POST' | 'PUT' | 'PATCH',
  url: string,
  data?: any,
  suppressError?: boolean,
  isRetry = false
): Promise<any> {
  try {
    if (!isOnline()) {
      const offlineError: ApiError = {
        message: 'No internet connection',
        isOffline: true,
      }
      throw offlineError
    }

    // Handle URL construction: remove trailing slash from BASE_URL and ensure leading slash on url
    const baseUrl = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL
    const urlPath = url.startsWith('/') ? url : `/${url}`
    const fullUrl = url.startsWith('http') ? url : `${baseUrl}${urlPath}`

    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    }

    // Note: No Authorization header needed - httpOnly cookies are sent automatically

    // Encrypt payload if encryption is enabled and route is not skipped
    // By default, ALL POST/PUT/PATCH requests are encrypted when ENABLE_ENCRYPTION is true
    let requestBody: string | undefined
    if (data) {
      const encryptionEnabled = isEncryptionEnabled()
      const skipEncryption = shouldSkipEncryption(url)

      if (encryptionEnabled && !skipEncryption) {
        // Prepare payload with replay protection (nonce and timestamp)
        const payloadWithReplayProtection = preparePayload(data)
        
        // Encrypt payload using asymmetric encryption (RSA + AES hybrid)
        try {
          const { encryptedData, encryptedKey, iv } = await encryptPayload(payloadWithReplayProtection)
          
          // Prepare the encrypted payload with new format
          requestBody = JSON.stringify({
            encryptedData,
            encryptedKey, // Encrypted AES key
            iv, // IV for AES encryption
          })
        } catch (encryptionError) {
          console.error('Encryption failed:', encryptionError)
          throw new Error('Failed to encrypt request payload')
        }
      } else {
        // Send plain JSON (for skipped routes or when encryption is disabled)
        requestBody = JSON.stringify(data)
      }
    }

    const response = await fetch(fullUrl, {
      method,
      headers,
      credentials: 'include', // Important: sends httpOnly cookies automatically
      body: requestBody,
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
      
      // Handle 401 Unauthorized - try to refresh token
      if (response.status === 401 && !isRetry) {
        const refreshed = await refreshAccessToken()
        if (refreshed) {
          // Retry the request with new token (only once)
          return await apiPostHelper(method, url, data, suppressError, true)
        }
        // If refresh failed, refreshAccessToken already redirected to login
        throw new Error('Authentication failed')
      }
      
      const error: any = {
        response: {
          status: response.status,
          data: errorData,
        },
        message: errorData.message || `HTTP ${response.status}`,
      }
      throw error
    }

    // Handle empty responses
    const contentType = response.headers.get('content-type')
    if (contentType && contentType.includes('application/json')) {
      return await response.json()
    }
    
    return { success: true }
  } catch (error: any) {
    return handleApiError(error, suppressError)
  }
}

/**
 * Convenience function for GET requests
 */
export async function apiGet(url: string, suppressError?: boolean): Promise<any> {
  return apiGetHelper('GET', url, suppressError)
}

/**
 * Convenience function for POST requests
 */
export async function apiPost(url: string, data?: any, suppressError?: boolean): Promise<any> {
  return apiPostHelper('POST', url, data, suppressError)
}

/**
 * Convenience function for PUT requests
 */
export async function apiPut(url: string, data?: any, suppressError?: boolean): Promise<any> {
  return apiPostHelper('PUT', url, data, suppressError)
}

/**
 * Convenience function for PATCH requests
 */
export async function apiPatch(url: string, data?: any, suppressError?: boolean): Promise<any> {
  return apiPostHelper('PATCH', url, data, suppressError)
}

/**
 * DELETE Request Helper
 * Separate helper for DELETE method to avoid Content-Type header issues
 * DELETE requests have no body, so no Content-Type header should be sent
 * 
 * @param url - API endpoint (relative to BASE_URL)
 * @param suppressError - If true, don't show error notifications
 * @param isRetry - Internal flag to prevent infinite retry loops
 * @returns Promise with response data
 */
async function apiDeleteHelper(
  url: string,
  suppressError?: boolean,
  isRetry = false
): Promise<any> {
  try {
    if (!isOnline()) {
      const offlineError: ApiError = {
        message: 'No internet connection',
        isOffline: true,
      }
      throw offlineError
    }

    // Handle URL construction
    const baseUrl = BASE_URL.endsWith('/') ? BASE_URL.slice(0, -1) : BASE_URL
    const urlPath = url.startsWith('/') ? url : `/${url}`
    const fullUrl = url.startsWith('http') ? url : `${baseUrl}${urlPath}`

    // No Content-Type header for DELETE - it has no body
    const headers: HeadersInit = {}

    const response = await fetch(fullUrl, {
      method: 'DELETE',
      headers,
      credentials: 'include', // Send httpOnly cookies
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Unknown error' }))
      
      // Handle 401 Unauthorized - try to refresh token
      if (response.status === 401 && !isRetry) {
        const refreshed = await refreshAccessToken()
        if (refreshed) {
          // Retry the request with new token (only once)
          return await apiDeleteHelper(url, suppressError, true)
        }
        throw new Error('Authentication failed')
      }
      
      const error: any = {
        response: {
          status: response.status,
          data: errorData,
        },
        message: errorData.message || `HTTP ${response.status}`,
      }
      throw error
    }

    return await response.json()
  } catch (error: any) {
    return handleApiError(error, suppressError)
  }
}

/**
 * Convenience function for DELETE requests
 */
export async function apiDelete(url: string, suppressError?: boolean): Promise<any> {
  return apiDeleteHelper(url, suppressError)
}

