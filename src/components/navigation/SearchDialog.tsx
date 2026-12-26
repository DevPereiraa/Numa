import { useMemo, useState, type KeyboardEvent } from 'react'
import { Search } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Avatar, fullName, Modal } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useI18n } from '@/hooks/useI18n'
import { SKILLS } from '@/mocks/catalog'
import { normalize } from '@/utils/text'
import { navFor } from './navConfig'

export function SearchDialog({ onClose }: { onClose: () => void }) {
  const { t, tx, skill } = useI18n()
  const { db, mode } = useData()
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const navigate = useNavigate()

  const results = useMemo(() => {
    const q = normalize(query)
    const hit = (s: string) => normalize(s).includes(q)
    const pages = navFor(mode).flatMap((g) => g.pages).map((p) => ({ kind: 'searchPages' as const, key: p.path, to: p.path, label: t.nav[p.label], icon: <p.icon size={18} /> }))
    if (!q) return pages.slice(0, 7)
    return [
      ...db.people.filter((p) => hit(fullName(p)) || hit(tx(p.role))).slice(0, 6).map((p) => ({ kind: 'searchPeople' as const, key: p.id, to: `/people/${p.id}`, label: fullName(p), sub: tx(p.role), icon: <Avatar person={p} size={34} /> })),
      ...Object.keys(SKILLS).filter((id) => hit(skill(id))).slice(0, 5).map((id) => ({ kind: 'searchSkills' as const, key: id, to: `/skills?skill=${id}`, label: skill(id), icon: <span className="dot" /> })),
      ...pages.filter((p) => hit(p.label)),
    ]
  }, [query, db.people, mode, t, tx, skill])

  const go = (to?: string) => {
    if (!to) return
    onClose()
    navigate(to)
  }
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      setActive((a) => Math.max(0, Math.min(results.length - 1, a + (e.key === 'ArrowDown' ? 1 : -1))))
    }
    if (e.key === 'Enter') {
      e.preventDefault()
      go(results[active]?.to)
    }
  }
  return (
    <Modal title={t.common.search} onClose={onClose}>
      <div className="search-field">
        <Search size={18} aria-hidden />
        <input autoFocus className="input" value={query} placeholder={t.nav.searchPlaceholder} aria-label={t.nav.searchPlaceholder} onKeyDown={onKey} onChange={(e) => { setQuery(e.target.value); setActive(0) }} />
      </div>
      <div className="search-results">
        {!results.length && <p className="muted small" style={{ padding: 12 }}>{t.common.noResults}</p>}
        {results.map((r, i) => (
          <div key={r.kind + r.key}>
            {results[i - 1]?.kind !== r.kind && <p className="menu__title">{t.nav[r.kind]}</p>}
            <button type="button" className="menu__item" aria-current={i === active ? 'true' : undefined} onClick={() => go(r.to)} onMouseMove={() => setActive(i)}>
              {r.icon}<span className="grow">{r.label}{'sub' in r && <small>{r.sub}</small>}</span>
            </button>
          </div>
        ))}
      </div>
    </Modal>
  )
}
