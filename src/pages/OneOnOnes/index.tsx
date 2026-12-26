import { useState } from 'react'
import { ArrowLeft, Pencil, Plus, X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { QuickAdd } from '@/components/forms/ItemList'
import { PageHeader } from '@/components/layout/PageHeader'
import { MeetingModal } from '@/components/modals/MeetingModal'
import { Avatar, AvatarStack, Badge, Button, Card, CheckItem, EmptyState, fullName, IconButton, SectionHead, Select, Tabs, Textarea, VISIBILITY_ICON } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useI18n } from '@/hooks/useI18n'
import { canSeeMeeting, canSeeMeetingNote } from '@/services/privacy'
import type { Meeting, MeetingItem, NoteVisibility, Person } from '@/types'
import { uid } from '@/utils/id'
import { upsert, without } from '@/utils/list'

export default function OneOnOnes() {
  const { t, tx, date } = useI18n()
  const { db, me, mode, byId } = useData()
  const [params, setParams] = useSearchParams()
  const [editing, setEditing] = useState<Meeting | 'new' | null>(params.get('with') ? 'new' : null)
  // People & Culture also sees notes that participants addressed to them, and only those notes.
  const addressed = (m: Meeting) => mode === 'management' && me.access === 'people' && m.notes.some((n) => n.visibility === 'management')
  const mine = db.meetings.filter((m) => canSeeMeeting(m, me) || addressed(m))
  const upcoming = mine.filter((m) => !m.completed).sort((a, b) => a.date.localeCompare(b.date))
  const history = mine.filter((m) => m.completed).sort((a, b) => b.date.localeCompare(a.date))
  const chosen = mine.find((m) => m.id === params.get('id'))
  const [tab, setTab] = useState<'upcoming' | 'history'>(chosen?.completed ? 'history' : 'upcoming')
  const list = tab === 'upcoming' ? upcoming : history
  const selected = chosen ?? list[0]
  const people = (m: Meeting) => m.participantIds.filter((id) => id !== me.id).map((id) => byId(id)).filter((p): p is Person => p !== undefined)
  const close = (id?: string) => { setEditing(null); setParams(id ? { id } : {}, { replace: true }); if (id && editing === 'new') setTab('upcoming') }

  return (
    <>
      <PageHeader title={t.meetings.title} lead={t.meetings.lead}><Button variant="primary" icon={<Plus size={17} />} onClick={() => setEditing('new')}>{t.meetings.new}</Button></PageHeader>
      <div className="grid talks" data-open={Boolean(chosen)}>
        <div className="c4 talks__list">
          <Tabs label={t.nav.oneOnOnes} value={tab} onChange={(v) => { setTab(v); setParams({}, { replace: true }) }} items={[{ value: 'upcoming', label: `${t.meetings.upcoming} (${upcoming.length})` }, { value: 'history', label: `${t.meetings.history} (${history.length})` }]} />
          {!list.length && <EmptyState title={tab === 'upcoming' ? t.meetings.emptyUpcoming : t.meetings.history} text={tab === 'upcoming' ? t.meetings.emptyUpcomingText : t.meetings.emptyHistory} />}
          <ul>{list.map((m) => <li key={m.id}><button type="button" className="talk" aria-current={m.id === selected?.id ? 'true' : undefined} onClick={() => setParams({ id: m.id })}><span className="talk__date"><strong>{date(m.date, 'day')}</strong><span>{date(m.date, 'dow')}</span></span><span className="grow"><strong>{tx(m.title)}</strong><small>{people(m).map((p) => p.first).join(', ')} · {date(m.date, 'time')}</small></span><AvatarStack people={people(m)} size={36} max={2} /></button></li>)}</ul>
        </div>
        <div className="c8 talks__detail">
          <Button small variant="ghost" className="talks__back" icon={<ArrowLeft size={16} />} onClick={() => setParams({})}>{t.common.back}</Button>
          {selected ? <MeetingDetail key={selected.id} meeting={selected} guests={people(selected)} onEdit={() => setEditing(selected)} onMoved={(done) => { setTab(done ? 'history' : 'upcoming'); setParams({ id: selected.id }) }} /> : <Card look="panel"><EmptyState title={t.meetings.select} /></Card>}
        </div>
      </div>
      {editing && <MeetingModal meeting={editing === 'new' ? undefined : editing} withId={params.get('with') ?? undefined} coffee={params.has('coffee')} onClose={close} />}
    </>
  )
}

function MeetingDetail({ meeting: m, guests, onEdit, onMoved }: { meeting: Meeting; guests: Person[]; onEdit: () => void; onMoved: (done: boolean) => void }) {
  const { t, tx, date } = useI18n()
  const { db, me, byId, update } = useData()
  const inside = m.participantIds.includes(me.id)
  const [note, setNote] = useState('')
  const [visibility, setVisibility] = useState<NoteVisibility>('private')
  const [owner, setOwner] = useState(me.id)
  const save = (patch: Partial<Meeting>, target = m) => update((d) => ({ ...d, meetings: upsert(d.meetings, { ...target, ...patch }) }))
  const flip = (list: MeetingItem[], id: string) => list.map((x) => (x.id === id ? { ...x, done: !x.done } : x))
  const labels: Record<NoteVisibility, string> = { private: t.meetings.visPrivate, shared: t.meetings.visShared, management: t.meetings.visManagement }
  const notes = m.notes.filter((n) => (inside ? canSeeMeetingNote(n, me) : n.visibility === 'management'))
  const sameGroup = (x: Meeting) => x.participantIds.length === m.participantIds.length && x.participantIds.every((p) => m.participantIds.includes(p))
  const earlier = inside ? db.meetings.filter((x) => x.id !== m.id && x.completed && x.date < m.date && sameGroup(x)) : []
  const pending = earlier.flatMap((x) => x.nextSteps.filter((s) => !s.done).map((s) => ({ from: x, step: s })))
  const participants = m.participantIds.map((id) => byId(id)).filter((p): p is Person => p !== undefined)
  return (
    <Card className="stack stack--lg">
      <header className="row row--between row--wrap" style={{ alignItems: 'flex-start' }}>
        <div><h2 style={{ fontSize: '2rem' }}>{tx(m.title)}</h2><p className="muted cap">{date(m.date, 'weekday')}, {date(m.date, 'time')}</p></div>
        {inside && <IconButton small label={t.meetings.edit} tip="none" onClick={onEdit}><Pencil size={15} /></IconButton>}
      </header>
      <div className="row row--wrap">{(inside ? [me, ...guests] : guests).map((p) => <span key={p.id} className="tag"><Avatar person={p} size={24} />{p.id === me.id ? t.common.you : fullName(p)}</span>)}</div>
      {inside && (
        <>
          {earlier.length > 0 && <section className="card card--tone tone-yellow"><h3>{t.meetings.previous}</h3>{!pending.length && <p className="small">{t.meetings.previousEmpty}</p>}{pending.map(({ from, step }) => <CheckItem key={from.id + step.id} checked={false} onChange={() => save({ nextSteps: flip(from.nextSteps, step.id) }, from)}>{tx(step.text)} <span className="xs muted">{byId(step.ownerId)?.first}</span></CheckItem>)}</section>}
          <section><SectionHead level={3} title={t.meetings.topics} />{m.topics.map((x) => <ItemRow key={x.id} item={x} onToggle={() => save({ topics: flip(m.topics, x.id) })} onRemove={() => save({ topics: without(m.topics, x.id) })} />)}<QuickAdd placeholder={t.meetings.addTopic} onAdd={(text) => save({ topics: [...m.topics, { id: uid('t'), text, done: false }] })} /></section>
        </>
      )}
      <section>
        <SectionHead level={3} title={t.meetings.notes} />
        <ul className="stack">{notes.map((n) => { const Icon = VISIBILITY_ICON[n.visibility]; const a = byId(n.authorId); return <li key={n.id} className="meeting-note"><p>{tx(n.text)}</p><span className="row row--wrap xs muted"><Icon size={13} />{labels[n.visibility]} · {n.authorId === me.id ? t.common.you : a?.first} · {date(n.date, 'short')}{n.authorId === me.id && <button type="button" className="link" onClick={() => save({ notes: without(m.notes, n.id) })}>{t.common.delete}</button>}</span></li> })}</ul>
        {inside && (
          <form className="stack" style={{ marginTop: 12 }} onSubmit={(e) => { e.preventDefault(); if (!note.trim()) return; save({ notes: [...m.notes, { id: uid('n'), authorId: me.id, date: new Date().toISOString(), text: note.trim(), visibility }] }); setNote('') }}>
            <Textarea aria-label={t.meetings.addNote} rows={3} maxLength={800} value={note} placeholder={t.meetings.notePlaceholder} onChange={(e) => setNote(e.target.value)} />
            <div className="inline-form"><div className="grow"><Select aria-label={t.privacy.title} value={visibility} onChange={(v) => setVisibility(v as NoteVisibility)} options={(['private', 'shared', 'management'] as const).map((v) => ({ value: v, label: labels[v] }))} /></div><Button type="submit" disabled={!note.trim()}>{t.meetings.addNote}</Button></div>
          </form>
        )}
      </section>
      {inside && (
        <section>
          <SectionHead level={3} title={t.meetings.nextSteps} />
          {m.nextSteps.map((x) => <ItemRow key={x.id} item={x} owner={byId(x.ownerId)} onToggle={() => save({ nextSteps: flip(m.nextSteps, x.id) })} onRemove={() => save({ nextSteps: without(m.nextSteps, x.id) })} />)}
          <div className="stack"><Select aria-label={t.meetings.owner} value={owner} onChange={setOwner} options={participants.map((p) => ({ value: p.id, label: `${t.meetings.owner}: ${p.id === me.id ? t.common.you : fullName(p)}` }))} /><QuickAdd placeholder={t.meetings.addStep} onAdd={(text) => save({ nextSteps: [...m.nextSteps, { id: uid('s'), text, done: false, ownerId: owner }] })} /></div>
        </section>
      )}
      {inside && <div className="row">{m.completed ? <><Badge kind="good">{t.common.done}</Badge><Button small variant="ghost" onClick={() => { save({ completed: false }); onMoved(false) }}>{t.meetings.reopen}</Button></> : <Button variant="primary" onClick={() => { save({ completed: true }); onMoved(true) }}>{t.meetings.complete}</Button>}</div>}
    </Card>
  )
}

function ItemRow({ item, owner, onToggle, onRemove }: { item: MeetingItem; owner?: Person; onToggle: () => void; onRemove: () => void }) {
  const { t, tx } = useI18n()
  return <div className="row"><div className="grow"><CheckItem checked={item.done} onChange={onToggle}>{tx(item.text)}</CheckItem></div>{owner && <Avatar person={owner} size={28} label />}<IconButton small look="plain" tip="none" label={`${t.common.remove}: ${tx(item.text)}`} onClick={onRemove}><X size={15} /></IconButton></div>
}
