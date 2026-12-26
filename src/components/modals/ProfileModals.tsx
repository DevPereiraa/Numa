import { useRef, useState } from 'react'
import { X } from 'lucide-react'
import { QuickAdd, SortableList } from '@/components/forms/ItemList'
import { Avatar, Button, Field, IconButton, Input, Modal, SaveFooter, Select, Textarea, ToggleTag } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { keepText, useI18n } from '@/hooks/useI18n'
import { DEPARTMENTS, INTERESTS, SKILLS, VALUES } from '@/mocks/catalog'
import type { Availability, BringItem, BringKind, CollabStyle, DepartmentId, HoursPreference, JourneyEvent, JourneyType, LearningSkill, NeedItem, NeedKind, PersonSkill, SkillKind, SkillLevel, SpectrumKey, WorkPreferences, WorkStyleKey } from '@/types'
import { uid } from '@/utils/id'
import { upsert, without } from '@/utils/list'
import { resizeImage } from '@/utils/photos'

interface Close { onClose: () => void }
export const SPECTRA: SpectrumKey[] = ['communication', 'collaboration', 'environment', 'feedback']

function useSaver(onClose: () => void) {
  const { me, updatePerson } = useData()
  const { t } = useI18n()
  const toast = useToast()
  return (patch: Parameters<typeof updatePerson>[1]) => {
    updatePerson(me.id, patch)
    toast(t.common.saved)
    onClose()
  }
}

export function EditProfileModal({ onClose }: Close) {
  const { me } = useData()
  const { t, tx, lang } = useI18n()
  const save = useSaver(onClose)
  const toast = useToast()
  const file = useRef<HTMLInputElement>(null)
  const [f, setF] = useState({ first: me.first, last: me.last, role: tx(me.role), departmentId: me.departmentId, location: me.location, headline: tx(me.headline), intro: tx(me.intro), availability: me.availability, photo: me.photo })
  const [tried, setTried] = useState(false)
  const set = <K extends keyof typeof f>(key: K, value: (typeof f)[K]) => setF((x) => ({ ...x, [key]: value }))
  const missing = (v: string) => (tried && !v.trim() ? t.common.required : undefined)
  const submit = () => {
    setTried(true)
    if (!f.first.trim() || !f.last.trim() || !f.role.trim()) return
    save({ ...f, first: f.first.trim(), last: f.last.trim(), location: f.location.trim(), role: keepText(me.role, f.role, lang), headline: keepText(me.headline, f.headline, lang), intro: keepText(me.intro, f.intro, lang) })
  }
  return (
    <Modal title={t.profile.editProfile} onClose={onClose} onSubmit={submit} footer={<SaveFooter onClose={onClose} />}>
      <div className="form">
        <div className="row row--wrap" style={{ gap: 16 }}>
          <Avatar person={{ ...me, photo: f.photo }} size={84} />
          <div className="grow stack" style={{ gap: 6 }}>
            <div className="row row--wrap">
              <Button small onClick={() => file.current?.click()}>{t.profile.uploadPhoto}</Button>
              {f.photo && <Button small variant="ghost" onClick={() => set('photo', undefined)}>{t.profile.removePhoto}</Button>}
            </div>
            <span className="hint">{t.profile.photoHint}</span>
            <input ref={file} type="file" accept="image/*" hidden onChange={async (e) => {
              const chosen = e.target.files?.[0]
              e.target.value = ''
              if (!chosen) return
              try { set('photo', await resizeImage(chosen)) } catch { toast(t.profile.photoError, 'warn') }
            }} />
          </div>
        </div>
        <div className="form__pair">
          <Field label={t.profile.firstName} error={missing(f.first)}><Input value={f.first} maxLength={24} onChange={(e) => set('first', e.target.value)} /></Field>
          <Field label={t.profile.lastName} error={missing(f.last)}><Input value={f.last} maxLength={24} onChange={(e) => set('last', e.target.value)} /></Field>
        </div>
        <div className="form__pair">
          <Field label={t.profile.role} error={missing(f.role)}><Input value={f.role} maxLength={60} onChange={(e) => set('role', e.target.value)} /></Field>
          <Field label={t.profile.department}><Select value={f.departmentId} onChange={(v) => set('departmentId', v as DepartmentId)} options={(Object.keys(DEPARTMENTS) as DepartmentId[]).map((d) => ({ value: d, label: tx(DEPARTMENTS[d].name) }))} /></Field>
        </div>
        <div className="form__pair">
          <Field label={t.profile.location}><Input value={f.location} maxLength={40} onChange={(e) => set('location', e.target.value)} /></Field>
          <Field label={t.profile.availability}><Select value={f.availability} onChange={(v) => set('availability', v as Availability)} options={(['available', 'focus', 'mentoring', 'away'] as const).map((a) => ({ value: a, label: t.availability[a] }))} /></Field>
        </div>
        <Field label={t.profile.headline}><Input value={f.headline} maxLength={90} onChange={(e) => set('headline', e.target.value)} /></Field>
        <Field label={t.profile.introLabel}><Textarea rows={5} value={f.intro} maxLength={600} onChange={(e) => set('intro', e.target.value)} /></Field>
      </div>
    </Modal>
  )
}

export function ValuesModal({ onClose }: Close) {
  const { me } = useData()
  const { t, value } = useI18n()
  const save = useSaver(onClose)
  const [values, setValues] = useState(me.values)
  return (
    <Modal title={t.profile.coreValues} onClose={onClose} onSubmit={() => save({ values })} footer={<SaveFooter onClose={onClose} />}>
      <div className="form">
        <p className="small muted">{t.profile.valuesHint}</p>
        <SortableList items={values} label={value} onChange={setValues} />
        <span className="label">{t.profile.addValue}</span>
        <div className="row row--wrap">{Object.keys(VALUES).filter((v) => !values.includes(v)).map((v) => <ToggleTag key={v} on={false} onClick={() => setValues([...values, v])}>+ {value(v)}</ToggleTag>)}</div>
        <QuickAdd placeholder={t.profile.customValue} onAdd={(x) => !values.includes(x) && setValues([...values, x])} />
      </div>
    </Modal>
  )
}

export function InterestsModal({ onClose }: Close) {
  const { me } = useData()
  const { t, interest } = useI18n()
  const save = useSaver(onClose)
  const [chosen, setChosen] = useState(me.interests)
  const all = [...new Set([...Object.keys(INTERESTS), ...chosen])]
  return (
    <Modal title={t.connections.editInterests} onClose={onClose} onSubmit={() => save({ interests: chosen })} footer={<SaveFooter onClose={onClose} />}>
      <div className="form">
        <p className="muted">{t.connections.interestsText}</p>
        <div className="row row--wrap">{all.map((i) => <ToggleTag key={i} on={chosen.includes(i)} onClick={() => setChosen((c) => (c.includes(i) ? c.filter((x) => x !== i) : [...c, i]))}>{interest(i)}</ToggleTag>)}</div>
        <QuickAdd placeholder={t.profile.customValue} onAdd={(x) => !chosen.includes(x) && setChosen([...chosen, x])} />
      </div>
    </Modal>
  )
}

export function SkillsModal({ onClose }: Close) {
  const { me } = useData()
  const { t, skill, compare } = useI18n()
  const save = useSaver(onClose)
  const [skills, setSkills] = useState<PersonSkill[]>(me.skills)
  const [learning, setLearning] = useState<LearningSkill[]>(me.learning)
  const [kind, setKind] = useState<SkillKind | 'learn'>('technical')
  const taken = new Set([...skills, ...learning].map((s) => s.id))
  const add = (id: string) => {
    if (!id || taken.has(id)) return
    if (kind === 'learn') setLearning((l) => [...l, { id, state: 'want' }])
    else setSkills((s) => [...s, { id, kind, level: 2 }])
  }
  const kinds = [{ value: 'technical', label: t.profile.technical }, { value: 'soft', label: t.profile.soft }, { value: 'expertise', label: t.profile.expertise }]
  const levels = ([1, 2, 3, 4] as const).map((n) => ({ value: String(n), label: t.level[`l${n}`] }))
  return (
    <Modal wide title={t.profile.skills} onClose={onClose} onSubmit={() => save({ skills, learning })} footer={<SaveFooter onClose={onClose} />}>
      <div className="form">
        <p className="small muted">{t.profile.selfDeclared}</p>
        <ul className="edit-rows">
          {skills.map((s) => (
            <li key={s.id}>
              <strong>{skill(s.id)}</strong>
              <Select aria-label={`${t.profile.skillKind}: ${skill(s.id)}`} value={s.kind} options={kinds} onChange={(v) => setSkills((l) => l.map((x) => (x.id === s.id ? { ...x, kind: v as SkillKind } : x)))} />
              <Select aria-label={`${t.profile.skillLevel}: ${skill(s.id)}`} value={String(s.level)} options={levels} onChange={(v) => setSkills((l) => l.map((x) => (x.id === s.id ? { ...x, level: Number(v) as SkillLevel } : x)))} />
              <IconButton small look="plain" tip="none" label={`${t.common.remove}: ${skill(s.id)}`} onClick={() => setSkills((l) => without(l, s.id))}><X size={16} /></IconButton>
            </li>
          ))}
          {learning.map((s) => (
            <li key={s.id}>
              <strong>{skill(s.id)}</strong><span className="small muted">{t.profile.toDevelop}</span>
              <Select aria-label={`${t.common.status}: ${skill(s.id)}`} value={s.state} options={[{ value: 'want', label: t.development.want }, { value: 'developing', label: t.development.developing }]} onChange={(v) => setLearning((l) => l.map((x) => (x.id === s.id ? { ...x, state: v as LearningSkill['state'] } : x)))} />
              <IconButton small look="plain" tip="none" label={`${t.common.remove}: ${skill(s.id)}`} onClick={() => setLearning((l) => without(l, s.id))}><X size={16} /></IconButton>
            </li>
          ))}
        </ul>
        <div className="form__pair">
          <Field label={t.profile.skillKind}><Select value={kind} onChange={(v) => setKind(v as typeof kind)} options={[...kinds, { value: 'learn', label: t.profile.toDevelop }]} /></Field>
          <Field label={t.profile.addSkill}><Select value="" onChange={add} options={[{ value: '', label: '—' }, ...Object.keys(SKILLS).filter((id) => !taken.has(id)).sort((a, b) => compare(skill(a), skill(b))).map((id) => ({ value: id, label: skill(id) }))]} /></Field>
        </div>
        <QuickAdd placeholder={t.profile.customSkill} onAdd={add} />
      </div>
    </Modal>
  )
}

export function PreferencesModal({ onClose }: Close) {
  const { me } = useData()
  const { t } = useI18n()
  const save = useSaver(onClose)
  const [p, setP] = useState<WorkPreferences>(me.preferences ?? { communication: 50, collaboration: 50, environment: 50, feedback: 50, hours: 'flexible', style: 'pairing' })
  return (
    <Modal title={t.profile.preferences} onClose={onClose} onSubmit={() => save({ preferences: p })} footer={<SaveFooter onClose={onClose} />}>
      <div className="form">
        {SPECTRA.map((key) => (
          <div key={key} className="field">
            <span className="label">{t.spectrumName[key]}</span>
            <div className="spectrum__poles"><span>{t.spectrum[key][0]}</span><span>{t.spectrum[key][1]}</span></div>
            <input className="range" type="range" min={0} max={100} step={5} value={p[key]} aria-label={`${t.spectrumName[key]}: ${t.spectrum[key].join(' / ')}`} onChange={(e) => setP({ ...p, [key]: Number(e.target.value) })} />
          </div>
        ))}
        <div className="form__pair">
          <Field label={t.profile.hours}><Select value={p.hours} onChange={(v) => setP({ ...p, hours: v as HoursPreference })} options={(['early', 'standard', 'late', 'flexible'] as const).map((h) => ({ value: h, label: t.hours[h] }))} /></Field>
          <Field label={t.profile.style}><Select value={p.style} onChange={(v) => setP({ ...p, style: v as CollabStyle })} options={(['pairing', 'workshops', 'written', 'independent'] as const).map((h) => ({ value: h, label: t.collabStyle[h] }))} /></Field>
        </div>
      </div>
    </Modal>
  )
}

export const STYLE_KEYS: WorkStyleKey[] = ['best', 'motivated', 'feedback', 'collaboration', 'know']
export function WorkStyleModal({ onClose }: Close) {
  const { me } = useData()
  const { t, tx, lang } = useI18n()
  const save = useSaver(onClose)
  const [answers, setAnswers] = useState(() => Object.fromEntries(STYLE_KEYS.map((k) => [k, tx(me.workStyle[k])])) as Record<WorkStyleKey, string>)
  return (
    <Modal title={t.profile.workStyle} onClose={onClose} footer={<SaveFooter onClose={onClose} />}
      onSubmit={() => save({ workStyle: Object.fromEntries(STYLE_KEYS.filter((k) => answers[k].trim()).map((k) => [k, keepText(me.workStyle[k], answers[k], lang)])) })}>
      <div className="form">{STYLE_KEYS.map((k) => <Field key={k} label={t.workStyle[k]}><Textarea rows={2} maxLength={180} style={{ minHeight: 64 }} value={answers[k]} onChange={(e) => setAnswers({ ...answers, [k]: e.target.value })} /></Field>)}</div>
    </Modal>
  )
}

export function BringNeedModal({ side, onClose }: Close & { side: 'bring' | 'need' }) {
  const { me } = useData()
  const { t, tx, lang } = useI18n()
  const save = useSaver(onClose)
  const kinds: Record<string, string> = side === 'bring' ? t.bringKind : t.needKind
  const [items, setItems] = useState<{ id: string; kind: string; text: string }[]>(me[side].map((i) => ({ ...i, text: tx(i.text) })))
  const [kind, setKind] = useState(Object.keys(kinds)[0])
  const submit = () => {
    const next = items.filter((i) => i.text.trim()).map((i) => ({ ...i, text: keepText(me[side].find((x) => x.id === i.id)?.text, i.text, lang) }))
    save(side === 'bring' ? { bring: next as BringItem[] } : { need: next as NeedItem[] })
  }
  const edit = (id: string, patch: Partial<(typeof items)[number]>) => setItems((l) => l.map((x) => (x.id === id ? { ...x, ...patch } : x)))
  const options = Object.entries(kinds).map(([value, label]) => ({ value: value as BringKind | NeedKind, label }))
  return (
    <Modal wide title={t.profile[side]} onClose={onClose} onSubmit={submit} footer={<SaveFooter onClose={onClose} />}>
      <div className="form">
        <ul className="edit-rows edit-rows--text">
          {items.map((i) => (
            <li key={i.id}>
              <Select aria-label={t.profile.kind} value={i.kind} options={options} onChange={(v) => edit(i.id, { kind: v })} />
              <Input aria-label={kinds[i.kind]} value={i.text} maxLength={120} onChange={(e) => edit(i.id, { text: e.target.value })} />
              <IconButton small look="plain" tip="none" label={t.common.remove} onClick={() => setItems((l) => without(l, i.id))}><X size={16} /></IconButton>
            </li>
          ))}
        </ul>
        <Field label={t.profile.kind}><Select value={kind} options={options} onChange={setKind} /></Field>
        <QuickAdd placeholder={side === 'bring' ? t.profile.bringEmpty : t.profile.needEmpty} onAdd={(text) => setItems((l) => [...l, { id: uid('i'), kind, text }])} />
      </div>
    </Modal>
  )
}

const MOMENTS: JourneyType[] = ['project', 'achievement', 'learning', 'recognition', 'role', 'milestone', 'goal', 'joined']
export function JourneyModal({ event, preset = 'project', onClose }: Close & { event?: JourneyEvent; preset?: JourneyType }) {
  const { t, tx, lang } = useI18n()
  const save = useSaver(onClose)
  const [type, setType] = useState<JourneyType>(event?.type ?? preset)
  const [title, setTitle] = useState(tx(event?.title))
  const [text, setText] = useState(tx(event?.text))
  const [date, setDate] = useState((event?.date ?? new Date().toISOString()).slice(0, 10))
  const [tried, setTried] = useState(false)
  const submit = () => {
    setTried(true)
    if (!title.trim() || !date) return
    const next: JourneyEvent = { id: event?.id ?? uid('j'), type, date: new Date(`${date}T12:00:00`).toISOString(), title: keepText(event?.title, title, lang), text: text.trim() ? keepText(event?.text, text, lang) : undefined }
    save((p) => ({ journey: upsert(p.journey, next) }))
  }
  return (
    <Modal title={event ? t.profile.editMoment : t.profile.addMoment} onClose={onClose} onSubmit={submit}
      footer={<SaveFooter onClose={onClose} extra={event && <Button variant="ghost" onClick={() => save((p) => ({ journey: without(p.journey, event.id) }))}>{t.common.delete}</Button>} />}>
      <div className="form">
        <div className="form__pair">
          <Field label={t.profile.momentType}><Select value={type} onChange={(v) => setType(v as JourneyType)} options={MOMENTS.map((m) => ({ value: m, label: t.journeyType[m] }))} /></Field>
          <Field label={t.common.date}><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field>
        </div>
        <Field label={t.common.title} error={tried && !title.trim() ? t.common.required : undefined}><Input value={title} maxLength={90} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label={`${t.common.description} (${t.common.optional})`}><Textarea value={text} maxLength={280} onChange={(e) => setText(e.target.value)} /></Field>
      </div>
    </Modal>
  )
}
