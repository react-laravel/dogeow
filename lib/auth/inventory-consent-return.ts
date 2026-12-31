export const INVENTORY_CONSENT_RESUME_KEY = 'dogeow:inventory-oauth:resume'
export const INVENTORY_CONSENT_PATH = '/oauth/dogeow/authorize'

export function takeInventoryConsentReturn(storage: Storage): string | null {
  try {
    const value = storage.getItem(INVENTORY_CONSENT_RESUME_KEY)
    storage.removeItem(INVENTORY_CONSENT_RESUME_KEY)
    if (!value) return null

    const result: { query?: unknown; expiresAt?: unknown } = JSON.parse(value)
    if (typeof result.expiresAt !== 'number' || result.expiresAt <= Date.now()) return null
    if (typeof result.query !== 'string' || result.query.length > 2048) return null
    return `${INVENTORY_CONSENT_PATH}?${new URLSearchParams(result.query)}`
  } catch {
    return null
  }
}
