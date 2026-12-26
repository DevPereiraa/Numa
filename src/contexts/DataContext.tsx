import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { createSeed, DB_VERSION, DEFAULT_SETTINGS } from '@/mocks/seed'
import { audienceFor, canSeeSection, manages } from '@/services/privacy'
import { clearDemoData, KEYS, read, remove, write } from '@/services/storage'
import type { Audience, Database, Mode, Person, SectionKey, Tone, UserSettings } from '@/types'
import { useToast } from './ToastContext'
import { useI18n } from '@/hooks/useI18n'

interface Session { meId: string; mode: Mode }
interface Data {
  db: Database
  update: (change: (db: Database) => Database) => void
  updatePerson: (id: string, patch: Partial<Person> | ((p: Person) => Partial<Person>)) => void
  reset: () => void
  me: Person
  mode: Mode
  setMode: (mode: Mode) => void
  signInAs: (id: string, mode?: Mode) => void
  byId: (id?: string) => Person | undefined
  audience: (owner: Person) => Audience
  can: (owner: Person, section: SectionKey) => boolean
  /** People the current viewer manages (empty in the employee experience). */
  reports: Person[]
  settings: UserSettings
  updateSettings: (patch: Partial<UserSettings>) => void
}

const Ctx = createContext<Data | null>(null)

/** Brings data saved by an earlier version up to date, keeping what the user changed. */
const migrate = (saved: Database): Database => {
  // v3 renamed the main demo profile
  const db = JSON.parse(JSON.stringify(saved).replaceAll('marina', 'emily').replaceAll(', ma-REE-na', '').replaceAll('Marina', 'Emily').replaceAll('Duarte', 'Parker').replaceAll('duarte', 'parker')) as Database
  // v1 described an illustrated portrait; only its colour is still used
  const people = db.people.map((p) => ({ ...p, tone: p.tone ?? (p as unknown as { look?: { tone: Tone } }).look?.tone ?? 'lilac' }))
  return { ...db, version: DB_VERSION, people }
}

const loadDb = (): Database => {
  const saved = read<Database>(KEYS.db)
  if (!Array.isArray(saved?.people)) return createSeed()
  if (saved.version === DB_VERSION) return saved
  if (saved.version > DB_VERSION) return createSeed()
  const recording = read<string>(KEYS.audio('marina'))
  if (recording && write(KEYS.audio('emily'), recording)) remove(KEYS.audio('marina'))
  return migrate(saved)
}

export function DataProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState(loadDb)
  const [session, setSession] = useState<Session>(() => read<Session>(KEYS.session) ?? { meId: 'emily', mode: 'employee' })
  const toast = useToast()
  const { t } = useI18n()
  const warned = useRef(false)

  useEffect(() => {
    if (write(KEYS.db, db)) warned.current = false
    else if (!warned.current) {
      warned.current = true
      toast(t.common.storageFull, 'warn')
    }
  }, [db, toast, t])
  useEffect(() => {
    write(KEYS.session, session)
  }, [session])

  const update = useCallback((change: (d: Database) => Database) => setDb(change), [])
  const updatePerson = useCallback<Data['updatePerson']>(
    (id, patch) =>
      setDb((d) => ({ ...d, people: d.people.map((p) => (p.id === id ? { ...p, ...(typeof patch === 'function' ? patch(p) : patch) } : p)) })),
    [],
  )

  const value = useMemo<Data>(() => {
    const index = new Map(db.people.map((p) => [p.id, p]))
    const me = index.get(session.meId) ?? db.people[0]
    const mode: Mode = me.access === 'employee' ? 'employee' : session.mode
    const audience = (owner: Person) => audienceFor(me, owner, mode, db.people)
    return {
      db, update, updatePerson, me, mode, audience,
      reset: () => {
        clearDemoData()
        setDb(createSeed())
      },
      setMode: (next) => setSession((s) => ({ ...s, mode: next })),
      signInAs: (id, next) => setSession((s) => ({ meId: id, mode: next ?? (index.get(id)?.access === 'employee' ? 'employee' : s.mode) })),
      byId: (id) => (id ? index.get(id) : undefined),
      can: (owner, section) => canSeeSection(owner, section, audience(owner)),
      reports: mode === 'management' ? db.people.filter((p) => manages(me, p, db.people)) : [],
      settings: db.settings[me.id] ?? DEFAULT_SETTINGS,
      updateSettings: (patch) =>
        setDb((d) => ({ ...d, settings: { ...d.settings, [me.id]: { ...(d.settings[me.id] ?? DEFAULT_SETTINGS), ...patch } } })),
    }
  }, [db, session, update, updatePerson])

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useData() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useData must be used inside DataProvider')
  return ctx
}
