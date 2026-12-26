import { differenceInCalendarDays, isToday, parseISO } from 'date-fns'
import type { MoodEntry, MoodKey } from '@/types'
import { mean } from '@/utils/list'

export const withinDays = (iso: string, days: number) => {
  const d = differenceInCalendarDays(new Date(), parseISO(iso))
  return d >= 0 && d < days
}

export const entriesOf = (moods: MoodEntry[], personId: string) =>
  moods.filter((m) => m.personId === personId).sort((a, b) => b.date.localeCompare(a.date))

export const checkedInToday = (moods: MoodEntry[], personId: string) =>
  moods.some((m) => m.personId === personId && isToday(parseISO(m.date)))

/** Average intensity each time a feeling was reported. Nothing is inferred. */
export function moodSummary(entries: MoodEntry[]) {
  const values = new Map<MoodKey, number[]>()
  entries.forEach((e) => e.feelings.forEach((f) => values.set(f.key, [...(values.get(f.key) ?? []), f.intensity])))
  return [...values.entries()]
    .map(([key, list]) => ({ key, value: Math.round(mean(list)) }))
    .sort((a, b) => b.value - a.value)
}
