// A teacher's own Gemini API key. It stays in this browser only: it is sent with each AI request and the
// server uses it for that request without storing it. Removing it returns to the school's key.

const STORAGE_KEY = 'enginelab-own-gemini-key'
export const PERSONAL_KEY_HEADER = 'X-Gemini-Key'
// Requests that call the AI; the key is never attached to anything else
const AI_PATHS = ['/api/chat/message', '/api/ai-workspace/generate', '/api/ai-workspace/check-key']

export const readPersonalKey = (storage = globalThis.localStorage) => {
  try {
    return storage?.getItem(STORAGE_KEY) || ''
  } catch {
    return ''
  }
}

export const savePersonalKey = (key, storage = globalThis.localStorage) => storage.setItem(STORAGE_KEY, key.trim())

export const removePersonalKey = (storage = globalThis.localStorage) => storage.removeItem(STORAGE_KEY)

export const looksLikeKey = (key) => /^\S{20,200}$/.test((key || '').trim())

export const maskKey = (key) => (key.length > 10 ? `${key.slice(0, 6)}…${key.slice(-4)}` : '…')

export const isAiRequest = (url = '') => AI_PATHS.some((path) => url.includes(path))
