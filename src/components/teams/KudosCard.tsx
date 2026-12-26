import { Link } from 'react-router-dom'
import { Hand } from 'lucide-react'
import { Avatar, fullName } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { fill, useI18n } from '@/hooks/useI18n'
import type { Recognition } from '@/types'

export function KudosCard({ item }: { item: Recognition }) {
  const { t, tx, ago } = useI18n()
  const { db, me, byId, update } = useData()
  const to = byId(item.toId)
  const from = byId(item.fromId)
  const value = db.org.values.find((v) => v.id === item.valueId)
  const cheered = item.cheers.includes(me.id)
  if (!to || !from) return null
  const toggle = () => update((d) => ({ ...d, recognitions: d.recognitions.map((r) => (r.id === item.id ? { ...r, cheers: cheered ? r.cheers.filter((c) => c !== me.id) : [...r.cheers, me.id] } : r)) }))
  return (
    <article className={`kudos tone-${value?.tone ?? 'yellow'}`}>
      <header><Link to={`/people/${to.id}`} className="person-line"><Avatar person={to} size={54} /><span><strong>{fullName(to)}</strong><small>{value && tx(value.name)}</small></span></Link></header>
      <p>{tx(item.message)}</p>
      <footer className="row row--between"><span className="small">{fill(t.recognition.from, { name: from.first })} · {ago(item.date)}</span><button type="button" className="cheer" aria-pressed={cheered} aria-label={`${cheered ? t.recognition.cheered : t.recognition.cheer} (${item.cheers.length})`} onClick={toggle}><Hand size={16} />{item.cheers.length}</button></footer>
    </article>
  )
}
