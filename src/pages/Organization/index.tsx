import { useRef, useState } from 'react'
import { Pencil, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader'
import { TONES } from '@/components/modals/NoteModal'
import { Mark } from '@/components/navigation/Logo'
import { ValuesRelation } from '@/components/teams/ValuesRelation'
import { Avatar, AvatarStack, Button, Card, Field, fullName, IconButton, Input, Modal, PersonLine, SaveFooter, SectionHead, Textarea, ToggleTag } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { fill, keepText, useI18n } from '@/hooks/useI18n'
import { DEPARTMENTS, VALUES } from '@/mocks/catalog'
import type { DepartmentId, OrgValue, Person, Tone } from '@/types'
import { uid } from '@/utils/id'
import { without } from '@/utils/list'
import { resizeImage } from '@/utils/photos'

export default function Organization() {
  const { t, tx } = useI18n()
  const { db, mode, can, byId } = useData()
  const [editing, setEditing] = useState(false)
  const [value, setValue] = useState<OrgValue | 'new' | null>(null)
  const canEdit = mode === 'management'
  const top = db.people.find((p) => !p.managerId)
  const heads = db.people.filter((p) => p.managerId === top?.id)
  return (
    <>
      <PageHeader title={t.org.title} lead={canEdit ? undefined : t.org.editOnly}>{canEdit && <Button icon={<Pencil size={16} />} onClick={() => setEditing(true)}>{t.org.edit}</Button>}</PageHeader>
      <div className="grid stretch">
        <Card className="c7 org-id"><OrgLogo logo={db.org.logo} name={db.org.name} /><h2>{db.org.name}</h2><p>{tx(db.org.description)}</p><span className="small muted">{fill(t.org.since, { year: db.org.founded })}</span></Card>
        <div className="c5 stack" style={{ gridTemplateRows: '1fr 1fr' }}><Card tone="yellow"><span className="small">{t.org.mission}</span><p className="statement">{tx(db.org.mission)}</p></Card><Card tone="sky"><span className="small">{t.org.vision}</span><p className="statement">{tx(db.org.vision)}</p></Card></div>
      </div>
      <section className="block"><SectionHead title={t.org.values}>{canEdit && <Button small variant="primary" icon={<Plus size={16} />} onClick={() => setValue('new')}>{t.org.addValue}</Button>}</SectionHead>
        <ul className="org-values">{db.org.values.map((v) => <li key={v.id} className={`tone-${v.tone}`}><h3>{tx(v.name)}</h3><p>{tx(v.description)}</p>{canEdit && <IconButton small look="plain" tip="none" label={`${t.org.editValue}: ${tx(v.name)}`} onClick={() => setValue(v)}><Pencil size={15} /></IconButton>}</li>)}</ul>
      </section>
      <Card className="block"><SectionHead title={t.org.relation} text={t.org.relationText} /><ValuesRelation values={db.org.values} people={db.people.filter((p) => can(p, 'values'))} /></Card>
      <section className="block"><SectionHead title={t.org.departments} /><ul className="departments">{(Object.keys(DEPARTMENTS) as DepartmentId[]).map((d) => { const people = db.people.filter((p) => p.departmentId === d); const head = byId(DEPARTMENTS[d].headId); return <li key={d} className="card"><i className={`dept-bar tone-${DEPARTMENTS[d].tone}`} /><h3>{tx(DEPARTMENTS[d].name)}</h3><AvatarStack people={people} max={6} /><p className="small muted">{fill(t.common.people, { n: people.length })}{head && <><br />{fill(t.org.ledBy, { name: fullName(head) })}</>}</p></li> })}</ul></section>
      <section className="block"><SectionHead title={t.org.leadership} />{top && <div className="tree"><Leader person={top} /><ul>{heads.map((h) => <li key={h.id}><Leader person={h} /><ul>{db.people.filter((p) => p.managerId === h.id && p.access !== 'employee').map((p) => <li key={p.id}><PersonLine person={p} size={40} /></li>)}</ul></li>)}</ul></div>}</section>
      {editing && <OrgModal onClose={() => setEditing(false)} />}
      {value && <ValueModal value={value === 'new' ? undefined : value} onClose={() => setValue(null)} />}
    </>
  )
}

const OrgLogo = ({ logo, name }: { logo?: string; name: string }) => (logo ? <img src={logo} alt={name} className="org-logo" /> : <Mark size={84} />)

function Leader({ person }: { person: Person }) {
  const { t, tx } = useI18n()
  const { db } = useData()
  const n = db.people.filter((p) => p.managerId === person.id).length
  return <Link to={`/people/${person.id}`} className="leader"><Avatar person={person} size={60} /><span><strong>{fullName(person)}</strong><span className="xs muted">{tx(person.role)}<br />{fill(t.org.reports, { n })}</span></span></Link>
}

function OrgModal({ onClose }: { onClose: () => void }) {
  const { t, tx, lang } = useI18n()
  const { db, update } = useData()
  const toast = useToast()
  const file = useRef<HTMLInputElement>(null)
  const o = db.org
  const [f, setF] = useState({ name: o.name, founded: String(o.founded), description: tx(o.description), mission: tx(o.mission), vision: tx(o.vision), logo: o.logo })
  const [tried, setTried] = useState(false)
  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }))
  const submit = () => {
    setTried(true)
    if (!f.name.trim()) return
    update((d) => ({ ...d, org: { ...d.org, name: f.name.trim(), logo: f.logo, founded: Number(f.founded) || d.org.founded, description: keepText(o.description, f.description, lang), mission: keepText(o.mission, f.mission, lang), vision: keepText(o.vision, f.vision, lang) } }))
    toast(t.common.saved)
    onClose()
  }
  return (
    <Modal title={t.org.edit} onClose={onClose} onSubmit={submit} footer={<SaveFooter onClose={onClose} />}>
      <div className="form">
        <div className="row row--wrap"><OrgLogo logo={f.logo} name={t.org.logo} /><Button small onClick={() => file.current?.click()}>{t.org.uploadLogo}</Button>{f.logo && <Button small variant="ghost" onClick={() => set({ logo: undefined })}>{t.org.removeLogo}</Button>}<input ref={file} hidden type="file" accept="image/*" onChange={async (e) => { const chosen = e.target.files?.[0]; if (!chosen) return; try { set({ logo: await resizeImage(chosen, 256) }) } catch { toast(t.profile.photoError, 'warn') } }} /></div>
        <div className="form__pair"><Field label={t.org.name} error={tried && !f.name.trim() ? t.common.required : undefined}><Input value={f.name} maxLength={40} onChange={(e) => set({ name: e.target.value })} /></Field><Field label={t.org.founded}><Input type="number" min={1800} max={2100} value={f.founded} onChange={(e) => set({ founded: e.target.value })} /></Field></div>
        <Field label={t.org.about}><Textarea value={f.description} maxLength={400} onChange={(e) => set({ description: e.target.value })} /></Field>
        <Field label={t.org.mission}><Textarea value={f.mission} maxLength={200} onChange={(e) => set({ mission: e.target.value })} /></Field>
        <Field label={t.org.vision}><Textarea value={f.vision} maxLength={200} onChange={(e) => set({ vision: e.target.value })} /></Field>
      </div>
    </Modal>
  )
}

function ValueModal({ value, onClose }: { value?: OrgValue; onClose: () => void }) {
  const { t, tx, lang, value: valueName } = useI18n()
  const { db, update } = useData()
  const toast = useToast()
  const [name, setName] = useState(tx(value?.name))
  const [text, setText] = useState(tx(value?.description))
  const [tone, setTone] = useState<Tone>(value?.tone ?? 'peach')
  const [related, setRelated] = useState(value?.related ?? [])
  const [tried, setTried] = useState(false)
  const submit = () => {
    setTried(true)
    if (!name.trim()) return
    const next: OrgValue = { id: value?.id ?? uid('v'), name: keepText(value?.name, name, lang), description: keepText(value?.description, text, lang), tone, related }
    update((d) => ({ ...d, org: { ...d.org, values: value ? d.org.values.map((v) => (v.id === value.id ? next : v)) : [...d.org.values, next] } }))
    toast(t.common.saved)
    onClose()
  }
  const remove = () => {
    if (db.org.values.length <= 1) return toast(t.org.lastValue, 'warn')
    if (db.recognitions.some((r) => r.valueId === value!.id)) return toast(t.org.inUse, 'warn')
    update((d) => ({ ...d, org: { ...d.org, values: without(d.org.values, value!.id) } }))
    toast(t.common.deleted)
    onClose()
  }
  return (
    <Modal title={value ? t.org.editValue : t.org.addValue} onClose={onClose} onSubmit={submit} footer={<SaveFooter onClose={onClose} extra={value && <Button variant="ghost" onClick={remove}>{t.common.delete}</Button>} />}>
      <div className="form">
        <Field label={t.org.valueName} error={tried && !name.trim() ? t.common.required : undefined}><Input value={name} maxLength={50} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label={t.org.valueText}><Textarea value={text} maxLength={200} onChange={(e) => setText(e.target.value)} /></Field>
        <div className="swatches" role="radiogroup" aria-label={t.journal.colour}>{TONES.map((c, i) => <button key={c} type="button" role="radio" aria-checked={tone === c} aria-label={`${t.journal.colour} ${i + 1}`} className={`tone-${c}`} onClick={() => setTone(c)} />)}</div>
        <span className="label">{t.org.related}</span>
        <div className="row row--wrap">{Object.keys(VALUES).map((v) => <ToggleTag key={v} on={related.includes(v)} onClick={() => setRelated((l) => (l.includes(v) ? l.filter((x) => x !== v) : [...l, v]))}>{valueName(v)}</ToggleTag>)}</div>
      </div>
    </Modal>
  )
}
