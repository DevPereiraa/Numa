import { Avatar, Card, fullName, PersonLine, SectionHead } from '@/components/ui'
import { useI18n } from '@/hooks/useI18n'
import { CATEGORY_TONE, SKILLS } from '@/mocks/catalog'
import type { Person, SkillCategory } from '@/types'

/** People × skills of one area. Alphabetical on purpose: this is a map, not a ranking. */
export function SkillsMatrix({ people, category }: { people: Person[]; category: SkillCategory }) {
  const { t, skill, compare } = useI18n()
  const ids = Object.keys(SKILLS).filter((id) => SKILLS[id].category === category)
  const rows = people.filter((p) => [...p.skills, ...p.learning].some((s) => ids.includes(s.id))).sort((a, b) => compare(fullName(a), fullName(b)))
  const cell = (p: Person, id: string) => {
    const has = p.skills.find((s) => s.id === id)
    if (has) return { size: 11 + has.level * 5, text: t.level[`l${has.level}`], ring: false }
    return p.learning.some((s) => s.id === id) ? { size: 24, text: t.skills.wantsRing, ring: true } : null
  }
  const Dot = ({ c }: { c: NonNullable<ReturnType<typeof cell>> }) => <i className={`matrix-dot ${c.ring ? 'matrix-dot--ring' : ''}`} style={{ width: c.size, height: c.size }} role="img" aria-label={c.text} title={c.text} />
  return (
    <Card className={`tone-${CATEGORY_TONE[category]}`}>
      <SectionHead title={t.category[category]} text={t.skills.matrixText} />
      <div className="legend" style={{ marginBottom: 18 }}>{([1, 2, 3, 4] as const).map((n) => <span key={n}><i className="matrix-dot" style={{ width: 11 + n * 5, height: 11 + n * 5 }} />{t.level[`l${n}`]}</span>)}<span><i className="matrix-dot matrix-dot--ring" style={{ width: 24, height: 24 }} />{t.skills.wantsRing}</span></div>
      <div className="matrix-scroll">
        <table className="matrix"><thead><tr><th scope="col"><span className="sr">{t.skills.person}</span></th>{ids.map((id) => <th key={id} scope="col">{skill(id)}</th>)}</tr></thead>
          <tbody>{rows.map((p) => <tr key={p.id}><th scope="row"><PersonLine person={p} size={38} /></th>{ids.map((id) => { const c = cell(p, id); return <td key={id}>{c ? <Dot c={c} /> : <span className="matrix-none" />}</td> })}</tr>)}</tbody></table>
      </div>
      <div className="matrix-mobile">{ids.map((id) => { const list = rows.filter((p) => cell(p, id)); return <section key={id}><h3>{skill(id)}</h3>{!list.length && <p className="small muted">{t.skills.nobodyHas}</p>}<ul>{list.map((p) => { const c = cell(p, id)!; return <li key={p.id}><Avatar person={p} size={36} /><span className="grow">{fullName(p)}<small className="xs muted">{c.text}</small></span><Dot c={c} /></li> })}</ul></section> })}</div>
    </Card>
  )
}
