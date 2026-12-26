import { useMemo, useState } from 'react'
import { Search, SlidersHorizontal } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { PersonCard } from '@/components/teams/PersonCard'
import { Button, EmptyState, fullName, Select } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { DEPARTMENTS } from '@/mocks/catalog'
import type { DepartmentId } from '@/types'
import { normalize } from '@/utils/text'

const EMPTY = { query: '', department: '', skill: '', location: '', availability: '' }
type Sort = 'name' | 'newest' | 'longest' | 'department'

export default function PeopleDirectory() {
  const { t, tx, skill, city, compare } = useI18n()
  const { db, can } = useData()
  const [f, setF] = useState(EMPTY)
  const [sort, setSort] = useState<Sort>('name')
  const [open, setOpen] = useState(false)
  const set = (patch: Partial<typeof EMPTY>) => setF((x) => ({ ...x, ...patch }))
  const options = useMemo(() => ({
    skills: [...new Set(db.people.filter((p) => can(p, 'skills')).flatMap((p) => p.skills.map((s) => s.id)))].sort((a, b) => compare(skill(a), skill(b))),
    cities: [...new Set(db.people.map((p) => p.location))].sort((a, b) => compare(city(a), city(b))),
  }), [db.people, can, skill, city, compare])
  const department = (id: DepartmentId) => tx(DEPARTMENTS[id].name)

  const people = db.people
    .filter((p) => (!f.query || normalize(fullName(p)).includes(normalize(f.query))) && (!f.department || p.departmentId === f.department) && (!f.location || p.location === f.location) && (!f.availability || p.availability === f.availability) && (!f.skill || (can(p, 'skills') && p.skills.some((s) => s.id === f.skill))))
    .sort((a, b) => sort === 'newest' ? b.joined.localeCompare(a.joined) : sort === 'longest' ? a.joined.localeCompare(b.joined) : (sort === 'department' ? compare(department(a.departmentId), department(b.departmentId)) : 0) || compare(fullName(a), fullName(b)))
  const active = Object.values(f).some(Boolean)
  const all = (label: string) => ({ value: '', label: `${label}: ${t.common.all.toLowerCase()}` })
  return (
    <>
      <PageHeader title={fill(t.directory.title, { org: db.org.name })} lead={fill(t.directory.lead, { n: db.people.length })} />
      <div className="directory-tools">
        <div className="search-field"><Search size={18} aria-hidden /><input className="input" type="search" value={f.query} placeholder={t.directory.searchPlaceholder} aria-label={t.directory.searchPlaceholder} onChange={(e) => set({ query: e.target.value })} /></div>
        <Button className="filters-toggle" icon={<SlidersHorizontal size={16} />} aria-expanded={open} onClick={() => setOpen(!open)}>{t.directory.filters}</Button>
        <div className="filters" data-open={open}>
          <Select aria-label={t.profile.department} value={f.department} onChange={(v) => set({ department: v })} options={[all(t.profile.department), ...(Object.keys(DEPARTMENTS) as DepartmentId[]).map((d) => ({ value: d, label: department(d) }))]} />
          <Select aria-label={t.directory.skill} value={f.skill} onChange={(v) => set({ skill: v })} options={[all(t.directory.skill), ...options.skills.map((s) => ({ value: s, label: skill(s) }))]} />
          <Select aria-label={t.directory.location} value={f.location} onChange={(v) => set({ location: v })} options={[all(t.directory.location), ...options.cities.map((c) => ({ value: c, label: city(c) }))]} />
          <Select aria-label={t.directory.availability} value={f.availability} onChange={(v) => set({ availability: v })} options={[all(t.directory.availability), ...(['available', 'focus', 'mentoring', 'away'] as const).map((a) => ({ value: a, label: t.availability[a] }))]} />
          <Select aria-label={t.directory.sort} value={sort} onChange={(v) => setSort(v as Sort)} options={([['name', t.directory.sortName], ['department', t.directory.sortDepartment], ['newest', t.directory.sortNewest], ['longest', t.directory.sortLongest]] as const).map(([value, label]) => ({ value, label: `${t.directory.sort}: ${label.toLowerCase()}` }))} />
        </div>
      </div>
      <div className="row row--between" style={{ minHeight: 44 }} aria-live="polite"><span className="small muted">{fill(t.directory.results, { n: people.length })}</span>{active && <Button small variant="ghost" onClick={() => setF(EMPTY)}>{t.directory.clear}</Button>}</div>
      {people.length ? <ul className="people-grid">{people.map((p) => <PersonCard key={p.id} person={p} />)}</ul> : <EmptyState title={t.directory.empty} text={t.directory.emptyText}><Button onClick={() => setF(EMPTY)}>{t.directory.clear}</Button></EmptyState>}
    </>
  )
}
