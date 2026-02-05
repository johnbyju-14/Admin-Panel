/**
 * Client-side Encryption Utilities
 * Implements RSA + AES hybrid encryption matching QuestAndGames-FE and MEMETV_BE backend
 * Uses Web Crypto API (browser native and Node.js 15+) for better compatibility
 * 
 * Hybrid Encryption (RSA + AES):
 * 1. Generate random AES key for each request
 * 2. Encrypt data with AES (fast, handles large payloads)
 * 3. Encrypt AES key with RSA public key (secure key exchange)
 * 4. Send both encrypted data and encrypted key to server
 */

import { getBackendUrl } from './env-config'

// Get crypto API - works in both browser and Node.js 15+
const getCrypto = () => {
  // Browser environment
  if (typeof window !== 'undefined' && window.crypto) {
    return window.crypto
  }
  // Node.js environment (globalThis.crypto is available in Node.js 15+)
  if (typeof globalThis !== 'undefined' && globalThis.crypto) {
    return globalThis.crypto
  }
  // Fallback for older Node.js versions
  if (typeof global !== 'undefined') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const nodeCrypto = require('crypto')
      return nodeCrypto.webcrypto || nodeCrypto
    } catch {
      // Fallback
    }
  }
  throw new Error('Web Crypto API is not available in this environment')
}

// Cache for public key to avoid fetching on every request
let cachedPublicKey: CryptoKey | null = null
let publicKeyFetchPromise: Promise<CryptoKey> | null = null

const BASE_URL = getBackendUrl()

/**
 * Fetches RSA public key from backend
 * Caches the key for subsequent requests
 */
export async function fetchPublicKey(): Promise<CryptoKey> {
  // Return cached key if available
  if (cachedPublicKey) {
    return cachedPublicKey
  }

  // If a fetch is already in progress, wait for it
  if (publicKeyFetchPromise) {
    return publicKeyFetchPromise
  }

  // Fetch public key from backend
  publicKeyFetchPromise = (async (): Promise<CryptoKey> => {
    try {
      const response = await fetch(`${BASE_URL}/crypto/public-key`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (!response.ok) {
        throw new Error(`Failed to fetch public key: ${response.status} ${response.statusText}`)
      }

      const data = await response.json()
      
      if (!data.success || !data.publicKey) {
        throw new Error('Invalid public key response from server')
      }

      // Import the public key for Web Crypto API
      const publicKey = await importRSAPublicKey(data.publicKey)
      
      // Cache the imported key
      cachedPublicKey = publicKey
      publicKeyFetchPromise = null
      
      return publicKey
    } catch (error) {
      publicKeyFetchPromise = null
      console.error('Error fetching public key:', error)
      throw new Error(`Failed to fetch public key: ${error instanceof Error ? error.message : 'Unknown error'}`)
    }
  })()

  return publicKeyFetchPromise
}

/**
 * Imports RSA public key from PEM format for Web Crypto API
 */
async function importRSAPublicKey(pemKey: string): Promise<CryptoKey> {
  try {
    // Remove PEM headers and whitespace
    const pemHeader = '-----BEGIN PUBLIC KEY-----'
    const pemFooter = '-----END PUBLIC KEY-----'
    const pemContents = pemKey
      .replace(pemHeader, '')
      .replace(pemFooter, '')
      .replace(/\s/g, '')

    // Convert base64 to ArrayBuffer
    const binaryDer = Uint8Array.from(atob(pemContents), c => c.charCodeAt(0))

    // Import the key
    const publicKey = await crypto.subtle.importKey(
      'spki',
      binaryDer.buffer,
      {
        name: 'RSA-OAEP',
        hash: 'SHA-256',
      },
      false,
      ['encrypt']
    )

    return publicKey
  } catch (error) {
    console.error('Error importing RSA public key:', error)
    throw new Error(`Failed to import public key: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Generates a unique nonce for replay attack protection
 */
export function generateNonce(): string {
  try {
    const crypto = getCrypto()
    // Use crypto.randomUUID if available (modern browsers and Node.js 15+)
    if (crypto.randomUUID) {
      return crypto.randomUUID()
    }
  } catch {
    // Fallback if crypto is not available
  }
  
  // Fallback for older browsers
  return (
    Math.random().toString(36).substring(2, 15) +
    Math.random().toString(36).substring(2, 15) +
    Date.now().toString(36)
  )
}

/**
 * Encrypts data using AES-256-CBC
 * Using CBC mode for compatibility with backend
 */
async function encryptAES(data: string, key: Uint8Array, iv: Uint8Array): Promise<Uint8Array> {
  const crypto = getCrypto()
  const encoder = new TextEncoder()
  const dataBuffer = encoder.encode(data)

  // Ensure we have ArrayBuffer (not SharedArrayBuffer)
  const keyBuffer = key.buffer instanceof ArrayBuffer ? key.buffer : new Uint8Array(key).buffer
  const ivBuffer = iv.buffer instanceof ArrayBuffer ? iv.buffer : new Uint8Array(iv).buffer

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBuffer,
    { name: 'AES-CBC', length: 256 },
    false,
    ['encrypt']
  )

  const encrypted = await crypto.subtle.encrypt(
    {
      name: 'AES-CBC',
      iv: ivBuffer,
    },
    cryptoKey,
    dataBuffer
  )

  return new Uint8Array(encrypted)
}

/**
 * Encrypts AES key using RSA-OAEP
 */
async function encryptRSA(aesKey: Uint8Array, publicKey: CryptoKey): Promise<Uint8Array> {
  try {
    const crypto = getCrypto()
    // Ensure we have ArrayBuffer (not SharedArrayBuffer)
    const aesKeyBuffer = aesKey.buffer instanceof ArrayBuffer ? aesKey.buffer : new Uint8Array(aesKey).buffer

    const encrypted = await crypto.subtle.encrypt(
      {
        name: 'RSA-OAEP',
      },
      publicKey,
      aesKeyBuffer
    )

    return new Uint8Array(encrypted)
  } catch (error) {
    console.error('RSA encryption error:', error)
    throw new Error(`Failed to encrypt AES key with RSA: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Converts Uint8Array to base64 string
 */
function arrayBufferToBase64(buffer: Uint8Array): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

/**
 * Encrypts payload using hybrid encryption (RSA + AES)
 * 
 * @param payload - The data to encrypt
 * @param publicKey - RSA public key (optional, will fetch if not provided)
 * @returns Object with encryptedData, encryptedKey, and iv (all base64 encoded)
 */
export async function encryptPayload(
  payload: any,
  publicKey: CryptoKey | null = null
): Promise<{
  encryptedData: string
  encryptedKey: string
  iv: string
}> {
  try {
    // Fetch public key if not provided
    if (!publicKey) {
      publicKey = await fetchPublicKey()
    }

    // Convert payload to JSON string
    const payloadString = JSON.stringify(payload)

    // Generate random AES key (32 bytes = 256 bits) and IV (16 bytes for CBC)
    const crypto = getCrypto()
    const aesKey = crypto.getRandomValues(new Uint8Array(32))
    const iv = crypto.getRandomValues(new Uint8Array(16))

    // Encrypt payload with AES
    const encryptedData = await encryptAES(payloadString, aesKey, iv)

    // Encrypt AES key with RSA
    const encryptedKey = await encryptRSA(aesKey, publicKey)

    // Return base64 encoded values
    return {
      encryptedData: arrayBufferToBase64(encryptedData),
      encryptedKey: arrayBufferToBase64(encryptedKey),
      iv: arrayBufferToBase64(iv),
    }
  } catch (error) {
    console.error('Encryption error:', error)
    throw new Error(`Failed to encrypt payload: ${error instanceof Error ? error.message : 'Unknown error'}`)
  }
}

/**
 * Prepares payload with replay protection (nonce and timestamp)
 * 
 * @param data - The data to prepare
 * @returns Data with nonce and timestamp added
 */
export function preparePayload(data: any): any {
  return {
    ...data,
    nonce: generateNonce(),
    timestamp: Date.now(),
  }
}

/**
 * Clears the cached public key (useful for testing or key rotation)
 */
export function clearPublicKeyCache(): void {
  cachedPublicKey = null
  publicKeyFetchPromise = null
}
