import type { CareerGoal, Person } from '@/types'

export type CompletenessKey = 'photo' | 'intro' | 'values' | 'skills' | 'preferences' | 'workStyle' | 'bringNeed' | 'voice' | 'goals' | 'journey'

/** What is filled in. This guides the owner and is never shown to anyone else. */
export function completeness(person: Person, goals: CareerGoal[]) {
  const items: { key: CompletenessKey; done: boolean }[] = [
    { key: 'intro', done: Boolean(person.intro) },
    { key: 'values', done: person.values.length >= 3 },
    { key: 'skills', done: person.skills.length >= 3 },
    { key: 'preferences', done: Boolean(person.preferences) },
    { key: 'workStyle', done: Object.values(person.workStyle).filter(Boolean).length >= 3 },
    { key: 'bringNeed', done: person.bring.length > 0 && person.need.length > 0 },
    { key: 'goals', done: goals.some((g) => g.personId === person.id) },
    { key: 'voice', done: Boolean(person.voice) },
    { key: 'journey', done: person.journey.length > 1 },
    { key: 'photo', done: Boolean(person.photo) },
  ]
  return { items, share: items.filter((i) => i.done).length / items.length }
}
