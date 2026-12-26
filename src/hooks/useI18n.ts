import { useMemo } from 'react'
import { format, formatDistanceStrict, formatDistanceToNowStrict, parseISO, type Locale } from 'date-fns'
import { enUS, es as esLocale, ptBR } from 'date-fns/locale'
import { usePreferences } from '@/contexts/PreferencesContext'
import { en, type Dictionary } from '@/locales/en'
import { es } from '@/locales/es'
import { pt } from '@/locales/pt'
import { CITIES, INTERESTS, SKILLS, VALUES } from '@/mocks/catalog'
import type { Lang, Text } from '@/types'

const DICTIONARIES: Record<Lang, Dictionary> = { en, pt, es }
const LOCALES: Record<Lang, Locale> = { en: enUS, pt: ptBR, es: esLocale }

/** fill('Hi {name}', { name: 'Ana' }) → 'Hi Ana' */
export const fill = (template: string, vars: Record<string, string | number>) =>
  template.replace(/\{(\w+)\}/g, (_, key) => String(vars[key] ?? ''))

/** Keeps the translated original when an edit left the text untouched. */
export const keepText = (original: Text | undefined, typed: string, lang: Lang): Text =>
  original && typeof original !== 'string' && original[lang] === typed.trim() ? original : typed.trim()

const PATTERNS = {
  short: { en: 'MMM d', pt: "d 'de' MMM", es: 'd MMM' },
  long: { en: 'PPP', pt: 'PPP', es: 'PPP' },
  weekday: { en: 'EEEE, MMMM d', pt: "EEEE, d 'de' MMMM", es: "EEEE, d 'de' MMMM" },
  month: { en: 'MMMM yyyy', pt: "MMMM 'de' yyyy", es: "MMMM 'de' yyyy" },
  day: { en: 'd', pt: 'd', es: 'd' },
  dow: { en: 'EEEEEE', pt: 'EEEEEE', es: 'EEEEEE' },
  time: { en: 'p', pt: 'p', es: 'p' },
} as const

export function useI18n() {
  const { lang } = usePreferences()
  return useMemo(() => {
    const locale = LOCALES[lang]
    const t = DICTIONARIES[lang]
    const tx = (text?: Text) => (!text ? '' : typeof text === 'string' ? text : text[lang])
    return {
      t, lang, tx,
      date: (iso: string, style: keyof typeof PATTERNS = 'long') => format(parseISO(iso), PATTERNS[style][lang], { locale }),
      ago: (iso: string) => formatDistanceToNowStrict(parseISO(iso), { locale, addSuffix: true }),
      since: (iso: string) => formatDistanceStrict(parseISO(iso), new Date(), { locale }),
      skill: (id: string) => (SKILLS[id] ? tx(SKILLS[id].name) : id),
      value: (id: string) => (VALUES[id] ? tx(VALUES[id].name) : id),
      interest: (id: string) => (INTERESTS[id] ? tx(INTERESTS[id]) : id),
      city: (id: string) => (CITIES[id] ? tx(CITIES[id]) : id),
      list: (items: string[]) => new Intl.ListFormat(lang === 'pt' ? 'pt-BR' : lang, { type: 'conjunction' }).format(items),
      percent: (n: number) => new Intl.NumberFormat(lang === 'pt' ? 'pt-BR' : lang, { style: 'percent', maximumFractionDigits: 0 }).format(n),
      compare: (a: string, b: string) => a.localeCompare(b, lang),
    }
  }, [lang])
}
export type I18n = ReturnType<typeof useI18n>
