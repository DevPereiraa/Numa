import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader'
import { KudosCard } from '@/components/teams/KudosCard'
import { Button, EmptyState, Field, fullName, Modal, SaveFooter, Select, Tabs, Textarea, ToggleTag } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { uid } from '@/utils/id'

type View = 'wall' | 'received' | 'given'
export default function Recognition() {
  const { t, tx } = useI18n()
  const { db, me } = useData()
  const [params, setParams] = useSearchParams()
  const to = params.get('to')
  const tab = params.get('tab')
  const view: View = tab === 'received' || tab === 'given' ? tab : 'wall'
  const [value, setValue] = useState('')
  const [creating, setCreating] = useState(Boolean(to))
  const close = () => { setCreating(false); if (to) setParams({}, { replace: true }) }
  const items = db.recognitions.filter((r) => (view === 'wall' || (view === 'received' ? r.toId : r.fromId) === me.id) && (!value || r.valueId === value)).sort((a, b) => b.date.localeCompare(a.date))
  return (
    <>
      <PageHeader title={t.recognition.title} lead={t.recognition.lead}><Button variant="primary" icon={<Plus size={17} />} onClick={() => setCreating(true)}>{t.recognition.new}</Button></PageHeader>
      <div className="stack">
        <Tabs<View> label={t.nav.recognition} value={view} onChange={(v) => setParams(v === 'wall' ? {} : { tab: v }, { replace: true })} items={[{ value: 'wall', label: t.recognition.wall }, { value: 'received', label: t.recognition.received }, { value: 'given', label: t.recognition.given }]} />
        <div className="row row--wrap"><ToggleTag on={!value} onClick={() => setValue('')}>{t.recognition.allValues}</ToggleTag>{db.org.values.map((v) => <ToggleTag key={v.id} on={value === v.id} onClick={() => setValue(v.id)}><i className={`dot tone-${v.tone}`} />{tx(v.name)}</ToggleTag>)}</div>
      </div>
      {items.length ? <ul className="wall">{items.map((r) => <li key={r.id}><KudosCard item={r} /></li>)}</ul> : <EmptyState title={view === 'given' ? t.recognition.emptyGiven : view === 'received' ? t.recognition.emptyReceived : t.common.noResults} />}
      {creating && <RecognitionModal to={to ?? ''} onClose={close} />}
    </>
  )
}

function RecognitionModal({ to, onClose }: { to: string; onClose: () => void }) {
  const { t, tx, compare } = useI18n()
  const { db, me, update, byId } = useData()
  const toast = useToast()
  const [toId, setTo] = useState(to)
  const [valueId, setValue] = useState(db.org.values[0]?.id ?? '')
  const [message, setMessage] = useState('')
  const [tried, setTried] = useState(false)
  const people = db.people.filter((p) => p.id !== me.id).sort((a, b) => compare(fullName(a), fullName(b)))
  const short = message.trim().length < 12
  const submit = () => {
    setTried(true)
    if (!toId || short) return
    update((d) => ({ ...d, recognitions: [{ id: uid('r'), fromId: me.id, toId, valueId, message: message.trim(), date: new Date().toISOString(), cheers: [] }, ...d.recognitions] }))
    toast(t.recognition.sent)
    onClose()
  }
  return (
    <Modal title={t.recognition.new} onClose={onClose} onSubmit={submit} footer={<SaveFooter onClose={onClose} label={t.recognition.send} />}>
      <div className="form">
        <Field label={t.recognition.to} error={tried && !toId ? t.common.required : undefined}><Select value={toId} onChange={setTo} options={[{ value: '', label: '—' }, ...people.map((p) => ({ value: p.id, label: fullName(p) }))]} /></Field>
        <div className="field"><span className="label">{t.recognition.value}</span><div className="row row--wrap">{db.org.values.map((v) => <ToggleTag key={v.id} on={valueId === v.id} onClick={() => setValue(v.id)}><i className={`dot tone-${v.tone}`} />{tx(v.name)}</ToggleTag>)}</div></div>
        <Field label={t.recognition.message} hint={fill(t.recognition.visibleAll, { org: db.org.name })} error={tried && short ? t.recognition.minMessage : undefined}><Textarea rows={5} maxLength={400} value={message} placeholder={fill(t.recognition.placeholder, { name: byId(toId)?.first ?? t.recognition.someone })} onChange={(e) => setMessage(e.target.value)} /></Field>
      </div>
    </Modal>
  )
}
