import { useEffect, useMemo, useRef, useState } from 'react'
import { Pencil, Plus, Search } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader'
import { CollectionModal } from '@/components/skills/CollectionModal'
import { SkillsMatrix } from '@/components/skills/SkillsMatrix'
import { AvatarStack, Button, Card, EmptyState, IconButton, PersonLine, SectionHead, Tabs, Tag, ToggleTag } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { CATEGORIES, CATEGORY_TONE, SKILLS } from '@/mocks/catalog'
import type { SkillCategory, SkillCollection } from '@/types'
import { normalize } from '@/utils/text'

type View = 'explore' | 'matrix' | 'byTeam' | 'collections'
export default function SkillsTalents() {
  const { t, tx, skill, compare } = useI18n()
  const { db, can } = useData()
  const [params, setParams] = useSearchParams()
  const [view, setView] = useState<View>('explore')
  const [category, setCategory] = useState<SkillCategory | 'all'>('all')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState<SkillCollection | 'new' | null>(null)
  const detail = useRef<HTMLDivElement>(null)
  const selected = params.get('skill') ?? 'productDesign'
  const people = useMemo(() => db.people.filter((p) => can(p, 'skills')), [db.people, can])

  const catalog = useMemo(() => {
    const ids = new Set([...Object.keys(SKILLS), ...people.flatMap((p) => [...p.skills, ...p.learning].map((s) => s.id))])
    return [...ids].map((id) => ({ id, has: people.filter((p) => p.skills.some((s) => s.id === id)).length, wants: people.filter((p) => p.learning.some((s) => s.id === id)).length })).sort((a, b) => compare(skill(a.id), skill(b.id)))
  }, [people, skill, compare])
  const listed = catalog.filter((s) => (category === 'all' || SKILLS[s.id]?.category === category) && normalize(skill(s.id)).includes(normalize(query)))
  const holders = people.flatMap((p) => p.skills.filter((s) => s.id === selected).map((s) => ({ person: p, level: s.level })))
  const learners = people.filter((p) => p.learning.some((s) => s.id === selected))
  const pick = (id: string) => {
    setParams({ skill: id }, { replace: true })
    if (window.innerWidth < 900) detail.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  useEffect(() => { if (params.get('skill')) setView('explore') }, [params])

  return (
    <>
      <PageHeader title={t.skills.title} lead={t.skills.lead} />
      <Tabs<View> label={t.nav.skills} value={view} onChange={setView} items={[{ value: 'explore', label: t.skills.explore }, { value: 'matrix', label: t.skills.matrix }, { value: 'byTeam', label: t.skills.byTeam }, { value: 'collections', label: t.skills.collections }]} />
      {(view === 'explore' || view === 'matrix') && (
        <div className="row row--wrap" style={{ margin: '20px 0' }}>
          {view === 'explore' && <ToggleTag on={category === 'all'} onClick={() => setCategory('all')}>{t.common.all}</ToggleTag>}
          {CATEGORIES.map((c) => <ToggleTag key={c} on={(view === 'matrix' && category === 'all' ? 'design' : category) === c} onClick={() => setCategory(c)}><i className={`dot tone-${CATEGORY_TONE[c]}`} />{t.category[c]}</ToggleTag>)}
        </div>
      )}
      {view === 'explore' && (
        <div className="grid">
          <div className="c7">
            <div className="search-field"><Search size={18} aria-hidden /><input className="input" type="search" value={query} placeholder={t.skills.searchPlaceholder} aria-label={t.skills.searchPlaceholder} onChange={(e) => setQuery(e.target.value)} /></div>
            {!listed.length && <EmptyState title={t.common.noResults} />}
            <ul className="skill-cloud">{listed.map((s) => (
              <li key={s.id}><button type="button" aria-pressed={selected === s.id} className={`tone-${CATEGORY_TONE[SKILLS[s.id]?.category] ?? 'peach'}`} onClick={() => pick(s.id)}><strong>{skill(s.id)}</strong><span className="xs">{fill(t.skills.knows, { n: s.has })} · {fill(t.skills.wantsShort, { n: s.wants })}</span></button></li>
            ))}</ul>
          </div>
          <div ref={detail} className="c5 skill-detail"><Card>
            <SectionHead title={skill(selected)} text={SKILLS[selected] && t.category[SKILLS[selected].category]} />
            <h3>{t.skills.has}</h3>
            {!holders.length && <p className="small muted">{t.skills.nobodyHas}</p>}
            {([4, 3, 2, 1] as const).map((lv) => { const list = holders.filter((h) => h.level === lv); return list.length > 0 && <div key={lv} className="stack" style={{ marginTop: 14 }}><span className="xs muted">{t.level[`l${lv}`]}</span>{list.map(({ person }) => <PersonLine key={person.id} person={person} />)}</div> })}
            <h3 style={{ marginTop: 28 }}>{t.skills.wants}</h3>
            {!learners.length && <p className="small muted">{t.skills.nobodyWants}</p>}
            <div className="stack" style={{ marginTop: 12 }}>{learners.map((p) => <PersonLine key={p.id} person={p} />)}</div>
            <p className="hint" style={{ marginTop: 20 }}>{t.profile.selfDeclared}</p>
          </Card></div>
        </div>
      )}
      {view === 'matrix' && <SkillsMatrix people={people} category={category === 'all' ? 'design' : category} />}
      {view === 'byTeam' && (
        <Card className="block"><SectionHead title={t.skills.byTeam} text={t.skills.teamText} />
          <div className="team-table">{db.teams.map((team) => {
            const members = people.filter((p) => p.teamId === team.id)
            return <section key={team.id}><h3><Link to={`/teams?team=${team.id}`} className="link">{team.name}</Link></h3><ul>{CATEGORIES.map((c) => { const n = members.filter((p) => p.skills.some((s) => SKILLS[s.id]?.category === c)).length; return <li key={c}><span className="small">{t.category[c]}</span><span className="pips" role="img" aria-label={`${n}`}>{members.map((m, i) => <i key={m.id} className={`tone-${CATEGORY_TONE[c]}`} data-on={i < n} />)}</span><b>{n}</b></li> })}</ul></section>
          })}</div>
        </Card>
      )}
      {view === 'collections' && (
        <div className="block">
          <SectionHead title={t.skills.collections} text={t.skills.collectionEmpty}><Button small variant="primary" icon={<Plus size={16} />} onClick={() => setEditing('new')}>{t.skills.newCollection}</Button></SectionHead>
          <div className="collections">{db.collections.map((c) => { const who = people.filter((p) => p.skills.some((s) => c.skillIds.includes(s.id))); return (
            <Card key={c.id} className="stack stack--lg"><div className="row row--between"><h3 style={{ fontSize: '1.5rem' }}>{tx(c.name)}</h3><IconButton small look="plain" tip="none" label={`${t.common.edit}: ${tx(c.name)}`} onClick={() => setEditing(c)}><Pencil size={15} /></IconButton></div><div className="row row--wrap">{c.skillIds.map((s) => <Tag key={s} tone={CATEGORY_TONE[SKILLS[s]?.category] ?? 'peach'}>{skill(s)}</Tag>)}</div><AvatarStack people={who} max={7} /><p className="small muted">{fill(t.skills.coverage, { n: who.length })}</p></Card>) })}</div>
        </div>
      )}
      {editing && <CollectionModal collection={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </>
  )
}
