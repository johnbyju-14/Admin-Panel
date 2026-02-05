/**
 * LocalStorage Utilities
 * Similar to QuestAndGames-FE/src/utils/localStorage.js
 * Provides safe localStorage access with error handling
 */

/**
 * Admin-specific storage keys
 * Only keeping IS_AUTHENTICATED flag for quick logout check (UX optimization)
 * Real auth tokens are in HTTP-only cookies (secure)
 * User data is stored in React Context (memory only)
 */
export const ADMIN_STORAGE_KEYS = {
  IS_AUTHENTICATED: 'admin_is_authenticated',
} as const

/**
 * Get item from localStorage
 * @param key - Storage key
 * @param defaultValue - Default value if key doesn't exist
 * @returns Stored value or default value
 */
export function getStorageItem<T = string>(key: string, defaultValue: T | null = null): T | null {
  if (typeof window === 'undefined') return defaultValue

  try {
    const item = localStorage.getItem(key)
    if (item === null) return defaultValue

    // Try to parse as JSON, fallback to string
    try {
      return JSON.parse(item) as T
    } catch {
      return item as T
    }
  } catch (error) {
    console.warn(`Error getting localStorage item for key "${key}":`, error)
    return defaultValue
  }
}

/**
 * Set item in localStorage
 * @param key - Storage key
 * @param value - Value to store (will be JSON stringified if object)
 */
export function setStorageItem(key: string, value: any): void {
  if (typeof window === 'undefined') return

  try {
    const stringValue = typeof value === 'string' ? value : JSON.stringify(value)
    localStorage.setItem(key, stringValue)
  } catch (error) {
    console.warn(`Error setting localStorage item for key "${key}":`, error)
  }
}

/**
 * Remove item from localStorage
 * @param key - Storage key
 */
export function removeStorageItem(key: string): void {
  if (typeof window === 'undefined') return

  try {
    localStorage.removeItem(key)
  } catch (error) {
    console.warn(`Error removing localStorage item for key "${key}":`, error)
  }
}

/**
 * Clear all localStorage items (or items with specific prefix)
 * @param prefix - Optional prefix to filter items (e.g., 'admin_')
 */
export function clearStorage(prefix?: string): void {
  if (typeof window === 'undefined') return

  try {
    if (prefix) {
      // Clear only items with prefix
      const keysToRemove: string[] = []
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i)
        if (key && key.startsWith(prefix)) {
          keysToRemove.push(key)
        }
      }
      keysToRemove.forEach((key) => localStorage.removeItem(key))
    } else {
      // Clear all localStorage
      localStorage.clear()
    }
  } catch (error) {
    console.warn('Error clearing localStorage:', error)
  }
}

/**
 * Set admin authentication flag in localStorage
 * This is the ONLY admin data stored in localStorage (for UX optimization)
 */
export function setAdminAuthenticated(isAuthenticated: boolean): void {
  setStorageItem(ADMIN_STORAGE_KEYS.IS_AUTHENTICATED, isAuthenticated)
}

/**
 * Get admin authentication flag from localStorage
 */
export function getAdminAuthenticated(): boolean {
  return getStorageItem<boolean>(ADMIN_STORAGE_KEYS.IS_AUTHENTICATED, false) === true
}

/**
 * Clear all admin-related storage
 * Only clears the IS_AUTHENTICATED flag
 */
export function clearAdminStorage(): void {
  removeStorageItem(ADMIN_STORAGE_KEYS.IS_AUTHENTICATED)
}

