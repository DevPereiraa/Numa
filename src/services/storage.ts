/**
 * The only module that touches localStorage. Everything the app remembers goes
 * through here, so keys, versioning and failure handling live in one place.
 */
const PREFIX = 'numa:'

export const KEYS = {
  db: 'db',
  prefs: 'preferences',
  session: 'session',
  audio: (personId: string) => `audio:${personId}`,
} as const

export function read<T>(key: string): T | null {
  try {
    const raw = window.localStorage.getItem(PREFIX + key)
    return raw === null ? null : (JSON.parse(raw) as T)
  } catch {
    return null
  }
}

/** Returns false when the browser refused the write (quota reached, storage blocked). */
export function write(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value))
    return true
  } catch {
    return false
  }
}

export function remove(key: string) {
  try {
    window.localStorage.removeItem(PREFIX + key)
  } catch {
    /* storage blocked: nothing to remove */
  }
}

/** Clears demo data and recordings. Theme and language are kept. */
export function clearDemoData() {
  try {
    Object.keys(window.localStorage)
      .filter((k) => k.startsWith(PREFIX) && k !== PREFIX + KEYS.prefs)
      .forEach((k) => window.localStorage.removeItem(k))
  } catch {
    /* storage blocked */
  }
}
