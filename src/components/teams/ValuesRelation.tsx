import { useMemo, useState } from 'react'
import { useI18n, fill } from '@/hooks/useI18n'
import { VALUES } from '@/mocks/catalog'
import type { OrgValue, Person } from '@/types'

/** Company values on the left, personal values on the right, linked by meaning. */
export function ValuesRelation({ values, people }: { values: OrgValue[]; people: Person[] }) {
  const { t, tx, value } = useI18n()
  const [focus, setFocus] = useState<string | null>(null)
  const { personal, links } = useMemo(() => {
    const count = (id: string) => people.filter((p) => p.values.includes(id)).length
    const links = values.flatMap((v) => v.related.map((r) => ({ org: v.id, tone: v.tone, personal: r, n: count(r) }))).filter((x) => x.n > 0)
    return { links, personal: [...new Set(links.map((x) => x.personal))].map((id) => ({ id, n: count(id) })) }
  }, [values, people])
  const height = Math.max(values.length * 74, personal.length * 40)
  const ly = (i: number) => ((i + 0.5) / values.length) * height
  const ry = (i: number) => ((i + 0.5) / Math.max(personal.length, 1)) * height
  const reach = (v: OrgValue) => people.filter((p) => p.values.some((x) => v.related.includes(x))).length
  return (
    <div className="relation" onMouseLeave={() => setFocus(null)}>
      <ul style={{ height }}>{values.map((v) => <li key={v.id} className={`tone-${v.tone}`} data-dim={focus !== null && focus !== v.id} tabIndex={0} onFocus={() => setFocus(v.id)} onBlur={() => setFocus(null)} onMouseEnter={() => setFocus(v.id)}><strong>{tx(v.name)}</strong><span className="xs muted">{fill(t.org.relationPeople, { n: reach(v) })}</span><span className="relation__tags">{v.related.map((r) => <span key={r} className="tag">{value(r)}</span>)}</span></li>)}</ul>
      <svg viewBox={`0 0 400 ${height}`} preserveAspectRatio="none" height={height} aria-hidden>
        {links.map((x) => { const a = ly(values.findIndex((v) => v.id === x.org)); const b = ry(personal.findIndex((p) => p.id === x.personal)); return <path key={x.org + x.personal} className={`tone-${x.tone}`} d={`M0 ${a} C180 ${a} 220 ${b} 400 ${b}`} strokeWidth={3 + x.n * 2} opacity={focus && focus !== x.org ? 0.12 : 0.85} /> })}
      </svg>
      <ul className="relation__right" style={{ height }}>{personal.map((p) => <li key={p.id} data-dim={focus !== null && !links.some((x) => x.org === focus && x.personal === p.id)}><i className={`dot tone-${VALUES[p.id]?.tone ?? 'lilac'}`} />{value(p.id)}<b>{p.n}</b></li>)}</ul>
    </div>
  )
}
