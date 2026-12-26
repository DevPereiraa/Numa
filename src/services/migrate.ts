import { DB_VERSION } from '@/mocks/seed'
import type { Database, Tone } from '@/types'
import { KEYS, read, remove, write } from './storage'

/** Demo people renamed over time: old id → [new id, old first, new first, old last, new last]. */
const RENAMED: Record<string, [string, string, string, string, string]> = {
  marina: ['emily', 'Marina', 'Emily', 'Duarte', 'Parker'],
  theo: ['ryan', 'Theo', 'Ryan', 'Lindqvist', 'Mitchell'],
  lucas: ['luke', 'Lucas', 'Luke', 'Ferreira', 'Foster'],
  priya: ['rachel', 'Priya', 'Rachel', 'Raman', 'Morgan'],
  ines: ['megan', 'Inês', 'Megan', 'Carvalho', 'Sullivan'],
  kenji: ['kevin', 'Kenji', 'Kevin', 'Mori', 'Brooks'],
  sofia: ['sarah', 'Sofía', 'Sarah', 'Álvarez', 'Collins'],
  yara: ['lauren', 'Yara', 'Lauren', 'Haddad', 'Hayes'],
  camila: ['chloe', 'Camila', 'Chloe', 'Rojas', 'Anderson'],
  mei: ['madison', 'Mei', 'Madison', 'Chen', 'Reed'],
  rafael: ['robert', 'Rafael', 'Robert', 'Nunes', 'Ellis'],
  zoe: ['zoe', 'Zoé', 'Zoe', 'Martins', 'Carter'],
  hana: ['hannah', 'Hana', 'Hannah', 'Suzuki', 'Price'],
  elias: ['ethan', 'Elias', 'Ethan', 'Weber', 'Walker'],
  beatriz: ['brooke', 'Beatriz', 'Brooke', 'Lima', 'Turner'],
  samuel: ['samuel', 'Samuel', 'Samuel', 'Adeyemi', 'Jenkins'],
  clara: ['claire', 'Clara', 'Claire', 'Fontaine', 'Thompson'],
  amara: ['angela', 'Amara', 'Angela', 'Okafor', 'Robinson'],
  diego: ['dylan', 'Diego', 'Dylan', 'Torres', 'Cooper'],
  tomas: ['thomas', 'Tomáš', 'Thomas', 'Novák', 'Griffin'],
  leila: ['leah', 'Leila', 'Leah', 'Santos', 'Simmons'],
}

export const currentId = (id: string) => RENAMED[id]?.[0] ?? id

const plain = (s: string) => s.normalize('NFD').replace(/[^\w.]/g, '').toLowerCase()
const FIRST = new Map(Object.values(RENAMED).map(([, from, to]) => [from, to]))
const IDS = new RegExp(`^((?:m|g)-)?(${Object.keys(RENAMED).join('|')})(?=$|-)`)
const NAMES = new RegExp(`(?<!\\p{L}|Escrita |Escritura )(${[...FIRST.keys()].join('|')})(?!\\p{L})`, 'gu')

const text = (s: string) =>
  s.replace(IDS, (_, prefix: string | undefined, id: string) => (prefix ?? '') + currentId(id))
    .replaceAll(', ma-REE-na', '')
    .replace(NAMES, (name) => FIRST.get(name)!)

function rename(value: unknown): unknown {
  if (typeof value === 'string') return value.startsWith('data:') ? value : text(value)
  if (Array.isArray(value)) return value.map(rename)
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [currentId(k), rename(v)]))
  return value
}

/** Brings data saved by an earlier version up to date, keeping what the user changed. */
export function migrate(saved: Database): Database {
  const people = saved.people.map((p) => {
    const entry = RENAMED[p.id]
    // v1 described an illustrated portrait; only its colour is still used
    const next = { ...p, tone: p.tone ?? (p as unknown as { look?: { tone: Tone } }).look?.tone ?? 'lilac' }
    if (!entry) return next
    const [, first, newFirst, last, newLast] = entry
    if (p.last === last) next.last = newLast
    if (p.email === `${plain(`${first}.${last}`)}@numa.studio`) next.email = `${plain(`${newFirst}.${newLast}`)}@numa.studio`
    return next
  })
  for (const id of Object.keys(RENAMED)) {
    const recording = id !== currentId(id) && read<string>(KEYS.audio(id))
    if (recording && write(KEYS.audio(currentId(id)), recording)) remove(KEYS.audio(id))
  }
  return { ...(rename({ ...saved, people }) as Database), version: DB_VERSION }
}
