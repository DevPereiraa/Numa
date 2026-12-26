import { useState } from 'react'
import { addDays, format, parseISO } from 'date-fns'
import { Avatar, Button, Field, fullName, Input, Modal, SaveFooter } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { fill, keepText, useI18n } from '@/hooks/useI18n'
import type { Meeting } from '@/types'
import { uid } from '@/utils/id'
import { upsert, without } from '@/utils/list'
import { normalize } from '@/utils/text'

export function MeetingModal({ meeting, withId, coffee, onClose }: { meeting?: Meeting; withId?: string; coffee?: boolean; onClose: (id?: string) => void }) {
  const { t, tx, lang, compare } = useI18n()
  const { db, me, update, byId } = useData()
  const toast = useToast()
  const guest = byId(withId)
  const start = meeting ? parseISO(meeting.date) : addDays(new Date().setHours(10, 0, 0, 0), 1)
  const [title, setTitle] = useState(meeting ? tx(meeting.title) : coffee && guest ? fill(t.connections.inviteTitle, { name: guest.first }) : '')
  const [date, setDate] = useState(format(start, 'yyyy-MM-dd'))
  const [time, setTime] = useState(format(start, 'HH:mm'))
  const [people, setPeople] = useState<string[]>(meeting ? meeting.participantIds.filter((p) => p !== me.id) : guest ? [guest.id] : [])
  const [query, setQuery] = useState('')
  const [tried, setTried] = useState(false)
  const list = db.people.filter((p) => p.id !== me.id && (people.includes(p.id) || normalize(fullName(p)).includes(normalize(query)))).sort((a, b) => Number(people.includes(b.id)) - Number(people.includes(a.id)) || Number(b.teamId === me.teamId) - Number(a.teamId === me.teamId) || compare(fullName(a), fullName(b)))
  const submit = () => {
    setTried(true)
    if (!people.length || !date || !time) return
    const id = meeting?.id ?? uid('mt')
    const next: Meeting = { ...(meeting ?? { hostId: me.id, topics: [], notes: [], nextSteps: [], completed: false }), id, title: title.trim() ? keepText(meeting?.title, title, lang) : t.meetings.titlePlaceholder, date: new Date(`${date}T${time}`).toISOString(), participantIds: [me.id, ...people] }
    update((d) => ({ ...d, meetings: upsert(d.meetings, next) }))
    toast(meeting ? t.common.saved : t.meetings.created)
    onClose(id)
  }
  return (
    <Modal title={meeting ? t.meetings.edit : t.meetings.new} onClose={() => onClose()} onSubmit={submit}
      footer={<SaveFooter onClose={() => onClose()} extra={meeting?.hostId === me.id && <Button variant="ghost" onClick={() => { update((d) => ({ ...d, meetings: without(d.meetings, meeting.id) })); toast(t.common.deleted); onClose() }}>{t.common.delete}</Button>} />}>
      <div className="form">
        <Field label={t.common.title}><Input value={title} placeholder={t.meetings.titlePlaceholder} maxLength={80} onChange={(e) => setTitle(e.target.value)} /></Field>
        <div className="form__pair"><Field label={t.common.date} error={tried && !date ? t.common.required : undefined}><Input type="date" value={date} onChange={(e) => setDate(e.target.value)} /></Field><Field label={t.common.time} error={tried && !time ? t.common.required : undefined}><Input type="time" value={time} onChange={(e) => setTime(e.target.value)} /></Field></div>
        <Field label={t.meetings.participants} error={tried && !people.length ? t.meetings.chooseSomeone : undefined}><Input type="search" value={query} placeholder={t.directory.searchPlaceholder} onChange={(e) => setQuery(e.target.value)} /></Field>
        <div className="pick-people">{list.map((p) => <button key={p.id} type="button" className="tag" aria-pressed={people.includes(p.id)} onClick={() => setPeople((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l, p.id]))}><Avatar person={p} size={24} />{fullName(p)}</button>)}</div>
      </div>
    </Modal>
  )
}
