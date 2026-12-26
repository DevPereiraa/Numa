import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { KEYS, read, write } from '@/services/storage'
import type { Lang } from '@/types'

export type Theme = 'light' | 'dark'
interface Stored { theme?: Theme; lang?: Lang; reduceMotion?: boolean }
interface Preferences {
  theme: Theme
  /** true while the theme follows the device */
  followsSystem: boolean
  setTheme: (theme: Theme | 'system') => void
  lang: Lang
  setLang: (lang: Lang) => void
  reduceMotion: boolean
  setReduceMotion: (value: boolean) => void
}

const Ctx = createContext<Preferences | null>(null)
const darkQuery = () => (typeof window.matchMedia === 'function' ? window.matchMedia('(prefers-color-scheme: dark)') : null)

export function PreferencesProvider({ children }: { children: ReactNode }) {
  // Priority: saved choice, then the device, then the defaults (light, English).
  const [stored, setStored] = useState<Stored>(() => read<Stored>(KEYS.prefs) ?? {})
  const [systemDark, setSystemDark] = useState(() => darkQuery()?.matches ?? false)

  useEffect(() => {
    const query = darkQuery()
    if (!query) return
    const onChange = () => setSystemDark(query.matches)
    query.addEventListener('change', onChange)
    return () => query.removeEventListener('change', onChange)
  }, [])

  const theme: Theme = stored.theme ?? (systemDark ? 'dark' : 'light')
  const lang: Lang = stored.lang && ['en', 'pt', 'es'].includes(stored.lang) ? stored.lang : 'en'
  const reduceMotion = stored.reduceMotion ?? false

  useEffect(() => {
    write(KEYS.prefs, stored)
  }, [stored])

  useEffect(() => {
    const root = document.documentElement
    root.dataset.theme = theme
    root.lang = lang === 'pt' ? 'pt-BR' : lang
    root.dataset.motion = reduceMotion ? 'reduced' : 'full'
  }, [theme, lang, reduceMotion])

  const value = useMemo<Preferences>(
    () => ({
      theme,
      followsSystem: !stored.theme,
      setTheme: (next) => setStored((s) => ({ ...s, theme: next === 'system' ? undefined : next })),
      lang,
      setLang: (next) => setStored((s) => ({ ...s, lang: next })),
      reduceMotion,
      setReduceMotion: (next) => setStored((s) => ({ ...s, reduceMotion: next })),
    }),
    [theme, stored.theme, lang, reduceMotion],
  )
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function usePreferences() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('usePreferences must be used inside PreferencesProvider')
  return ctx
}
