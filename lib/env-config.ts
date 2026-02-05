/**
 * Environment Configuration
 * Centralized environment variable management
 * All environment variables should be accessed through this file
 * Similar to MEMETV_BE/src/config/env.js pattern
 * 
 * Environment Files:
 * - .env.development (local development)
 * - .env.qa (QA/staging)
 * - .env.production (production)
 * - .env.local (local overrides, gitignored)
 */

// Determine current environment
// Next.js NODE_ENV is 'development' | 'production' | 'test'
// We use NEXT_PUBLIC_ENV for QA environment
const getCurrentEnv = (): 'development' | 'qa' | 'production' => {
  // Check for custom QA environment variable
  if (process.env.NEXT_PUBLIC_ENV === 'qa' || process.env.APP_ENV === 'qa') {
    return 'qa'
  }
  
  const nodeEnv = process.env.NODE_ENV || 'development'
  return nodeEnv === 'production' ? 'production' : 'development'
}

const currentEnv = getCurrentEnv()

const envConfig = {
  // Backend API Configuration
  BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || '',
  
  // Notification Service (Optional)
  NOTIFICATION_SERVICE_URL: process.env.NOTIFICATION_SERVICE_URL || '',
  NOTIFICATION_SERVICE_TOKEN: process.env.NOTIFICATION_SERVICE_TOKEN || '',
  
  // Encryption Configuration
  ENABLE_ENCRYPTION: process.env.NEXT_PUBLIC_ENABLE_ENCRYPTION === 'true' || false,
  
  // Node Environment
  NODE_ENV: currentEnv,
  
  // Environment name (for logging/debugging)
  ENV_NAME: currentEnv,
}

/**
 * Get backend URL
 * @returns Backend API URL
 */
export function getBackendUrl(): string {
  return envConfig.BACKEND_URL
}

/**
 * Get notification service URL
 * @returns Notification service URL (optional)
 */
export function getNotificationServiceUrl(): string {
  return envConfig.NOTIFICATION_SERVICE_URL
}

/**
 * Get notification service token
 * @returns Notification service token (optional)
 */
export function getNotificationServiceToken(): string {
  return envConfig.NOTIFICATION_SERVICE_TOKEN
}

/**
 * Get node environment
 * @returns Current node environment
 */
export function getNodeEnv(): string {
  return envConfig.NODE_ENV
}

/**
 * Check if running in production
 * @returns True if production environment
 */
export function isProduction(): boolean {
  return envConfig.NODE_ENV === 'production'
}

/**
 * Check if running in QA/staging
 * @returns True if QA environment
 */
export function isQA(): boolean {
  return envConfig.NODE_ENV === 'qa'
}

/**
 * Check if running in development
 * @returns True if development environment
 */
export function isDevelopment(): boolean {
  return envConfig.NODE_ENV === 'development'
}

/**
 * Get current environment name
 * @returns Current environment name (development | qa | production)
 */
export function getEnvName(): string {
  return envConfig.ENV_NAME
}

/**
 * Check if encryption is enabled
 * @returns True if encryption is enabled
 */
export function isEncryptionEnabled(): boolean {
  return envConfig.ENABLE_ENCRYPTION
}

/**
 * Check if we're in a build context
 * During Next.js build, env vars might not be available
 */
function isBuildContext(): boolean {
  // Check for Next.js build phase indicators
  // During build, NEXT_PHASE is set or we're in a static generation context
  return (
    process.env.NEXT_PHASE === 'phase-production-build' ||
    process.env.NEXT_PHASE === 'phase-development-build' ||
    // If we're collecting page data (build phase) and env vars are missing, skip validation
    (process.env.NODE_ENV === 'production' && !process.env.NEXT_PUBLIC_BACKEND_URL && typeof process.env.NEXT_RUNTIME === 'undefined')
  )
}

/**
 * Validate required environment variables
 * Throws error in production/QA if required vars are missing
 * Skips validation during build phase
 */
export function validateEnvConfig(): void {
  // Skip validation during build phase - env vars will be available at runtime
  if (isBuildContext()) {
    return
  }

  const missing: string[] = []
  const envName = getEnvName()
  
  // Production and QA require backend URL
  if (isProduction() || isQA()) {
    if (!envConfig.BACKEND_URL || envConfig.BACKEND_URL === 'http://localhost:8888') {
      missing.push('NEXT_PUBLIC_BACKEND_URL')
    }
  }
  
  if (missing.length > 0) {
    const errorMsg = `[${envName.toUpperCase()}] Missing required environment variables: ${missing.join(', ')}`
    if (isProduction() || isQA()) {
      throw new Error(errorMsg)
    } else {
      console.warn(`⚠️  ${errorMsg}`)
    }
  }
  
  // Validate URL format (only if value is present)
  if (envConfig.BACKEND_URL && !envConfig.BACKEND_URL.startsWith('http://') && !envConfig.BACKEND_URL.startsWith('https://')) {
    throw new Error(`[${envName.toUpperCase()}] Invalid NEXT_PUBLIC_BACKEND_URL format. Must start with http:// or https://`)
  }
  
  // Log environment info (non-sensitive)
  if (typeof window === 'undefined') {
    console.log(`✅ Environment: ${envName.toUpperCase()}`)
    console.log(`✅ Backend URL: ${envConfig.BACKEND_URL}`)
  }
}

// Run validation on module load (server-side only)
// Skip validation during build phase - env vars may not be available during build
if (typeof window === 'undefined' && !isBuildContext()) {
  try {
    validateEnvConfig()
  } catch (error) {
    // During build, only warn instead of throwing
    if (isBuildContext()) {
      console.warn('Environment validation skipped during build')
    } else if (isProduction()) {
      throw error
    } else {
      console.warn('Environment validation warning:', error)
    }
  }
}

// Export the config object for direct access if needed
export default envConfig

