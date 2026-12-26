import { useMemo, useState } from 'react'
import { Coffee, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader'
import { InterestsModal } from '@/components/modals/ProfileModals'
import { TONES } from '@/components/modals/NoteModal'
import { AvatarStack, Button, Card, EmptyState, Field, Input, Modal, PersonLine, SaveFooter, SectionHead, Textarea } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { suggest, type Suggestion } from '@/services/connections'
import type { InterestGroup, Tone } from '@/types'
import { uid } from '@/utils/id'

export default function Connections() {
  const { t, tx, skill, interest, list } = useI18n()
  const { db, me, can, byId, settings, update } = useData()
  const toast = useToast()
  const [creating, setCreating] = useState(false)
  const [interests, setInterests] = useState(false)
  const found = useMemo(() => suggest(me, db.people.filter((p) => p.id !== me.id && db.settings[p.id]?.suggestConnections !== false), can), [me, db.people, db.settings, can])
  const blocks: [string, Suggestion[], string, (id: string) => string, Tone, string][] = [
    [t.connections.learnFrom, found.learnFrom, t.connections.whyLearn, skill, 'yellow', 'c7'],
    [t.connections.helpWith, found.helpWith, t.connections.whyHelp, skill, 'mint', 'c5'],
    [t.connections.similar, found.similar, t.connections.whySimilar, interest, 'pink', 'c5'],
    [t.connections.complementary, found.complementary, t.connections.whyComplement, skill, 'sky', 'c7'],
  ]
  const toggle = (g: InterestGroup) => {
    const inside = g.members.includes(me.id)
    update((d) => ({ ...d, groups: d.groups.map((x) => (x.id === g.id ? { ...x, members: inside ? x.members.filter((m) => m !== me.id) : [...x.members, me.id] } : x)) }))
    toast(fill(inside ? t.connections.left : t.connections.joined, { name: tx(g.name) }))
  }
  return (
    <>
      <PageHeader title={t.connections.title} lead={t.connections.lead}><Button onClick={() => setInterests(true)}>{t.connections.editInterests}</Button></PageHeader>
      {!settings.suggestConnections ? <EmptyState title={t.connections.off} text={t.connections.offText}><Link className="btn btn--soft" to="/settings?tab=privacy">{t.nav.settings}</Link></EmptyState> : (
        <div className="grid stretch">
          {blocks.map(([title, items, why, name, tone, span]) => (
            <Card key={title} tone={tone} className={span}>
              <SectionHead title={title} />
              {!items.length && <p>{t.connections.empty}</p>}
              <ul className="matches">{items.map(({ person, reasons }) => <li key={person.id}><PersonLine person={person} size={56} detail={`${t.connections.why} ${fill(why, { list: list(reasons.map(name)) })}`} /><Link className="icon-btn" aria-label={`${t.connections.invite}: ${person.first}`} title={t.connections.invite} to={`/one-on-ones?with=${person.id}&coffee=1`}><Coffee size={18} /></Link></li>)}</ul>
            </Card>
          ))}
          <Card look="flat" className="block"><SectionHead title={t.connections.mentors} /><ul className="mentors">{found.mentors.map((p) => <li key={p.id}><PersonLine person={p} size={64} detail={p.skills.filter((s) => s.level === 4).slice(0, 2).map((s) => skill(s.id)).join(' · ')} /></li>)}</ul></Card>
        </div>
      )}
      <section className="block">
        <SectionHead title={t.connections.groups}><Button small icon={<Plus size={16} />} onClick={() => setCreating(true)}>{t.connections.newGroup}</Button></SectionHead>
        <div className="groups-grid">{db.groups.map((g) => { const inside = g.members.includes(me.id); return <Card key={g.id} className={`group-card tone-${g.tone}`}><i className="group-card__orb" /><h3>{tx(g.name)}</h3><p className="muted">{tx(g.description)}</p><AvatarStack people={g.members.map((m) => byId(m)).filter((p) => p !== undefined)} /><Button small variant={inside ? 'soft' : 'primary'} aria-label={`${inside ? t.connections.leave : t.connections.join}: ${tx(g.name)}`} onClick={() => toggle(g)}>{inside ? t.connections.leave : t.connections.join}</Button></Card> })}</div>
      </section>
      {creating && <GroupModal onClose={() => setCreating(false)} />}
      {interests && <InterestsModal onClose={() => setInterests(false)} />}
    </>
  )
}

function GroupModal({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const { db, me, update } = useData()
  const toast = useToast()
  const [name, setName] = useState('')
  const [text, setText] = useState('')
  const [tried, setTried] = useState(false)
  const submit = () => {
    setTried(true)
    if (!name.trim()) return
    update((d) => ({ ...d, groups: [...d.groups, { id: uid('gr'), name: name.trim(), description: text.trim(), tone: TONES[db.groups.length % TONES.length], members: [me.id] }] }))
    toast(t.connections.created)
    onClose()
  }
  return <Modal title={t.connections.newGroup} onClose={onClose} onSubmit={submit} footer={<SaveFooter onClose={onClose} label={t.common.create} />}><div className="form"><Field label={t.connections.groupName} error={tried && !name.trim() ? t.common.required : undefined}><Input value={name} maxLength={50} onChange={(e) => setName(e.target.value)} /></Field><Field label={t.connections.groupText}><Textarea value={text} maxLength={160} onChange={(e) => setText(e.target.value)} /></Field></div></Modal>
}
