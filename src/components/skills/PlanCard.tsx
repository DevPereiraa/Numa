import { useState } from 'react'
import { isPast, parseISO } from 'date-fns'
import { Check, Pause, Pencil, Play, RotateCcw } from 'lucide-react'
import { QuickAdd } from '@/components/forms/ItemList'
import { Avatar, Badge, Button, CheckItem, IconButton, PersonLine, StepsBar, Tag, VISIBILITY_ICON } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { completePlan, savePlan, toggleStep } from '@/services/mutations'
import type { Plan } from '@/types'
import { uid } from '@/utils/id'

export function PlanCard({ plan, showPerson, onEdit }: { plan: Plan; showPerson?: boolean; onEdit: () => void }) {
  const { t, tx, date, ago, skill } = useI18n()
  const { byId, me, update } = useData()
  const toast = useToast()
  const [open, setOpen] = useState(!showPerson)
  const person = byId(plan.personId)
  const done = plan.steps.filter((s) => s.done).length
  const label = fill(t.plan.progress, { done, total: plan.steps.length })
  const late = plan.status === 'active' && isPast(parseISO(plan.due))
  const author = byId(plan.createdBy)
  const VisIcon = VISIBILITY_ICON[plan.visibility]
  const status = (s: Plan['status']) => update((db) => savePlan(db, { ...plan, status: s }))
  return (
    <article className="plan card">
      {showPerson && person && <PersonLine person={person} />}
      <header className="row row--between" style={{ alignItems: 'flex-start' }}>
        <h3>{tx(plan.title)}</h3>
        <IconButton small look="plain" tip="none" label={`${t.plan.edit}: ${tx(plan.title)}`} onClick={onEdit}><Pencil size={15} /></IconButton>
      </header>
      {plan.description && <p className="muted">{tx(plan.description)}</p>}
      <div className="row row--wrap">
        <Badge kind={plan.status === 'done' ? 'good' : undefined}>{t.plan[plan.status]}</Badge>
        {plan.skillId && <Tag outline>{skill(plan.skillId)}</Tag>}
        <Badge kind={late ? 'warn' : undefined}>{late ? `${t.plan.overdue} · ${date(plan.due, 'short')}` : fill(t.plan.due, { date: date(plan.due, 'short') })}</Badge>
        {!showPerson && <Badge><VisIcon size={12} />{t.privacy[plan.visibility]}</Badge>}
      </div>
      <div className="stack" style={{ gap: 8 }}><StepsBar done={done} total={plan.steps.length} label={label} /><div className="row row--between xs muted"><span>{label}</span><span>{fill(t.plan.updated, { time: ago(plan.updatedAt) })}</span></div></div>
      {showPerson && <button type="button" className="link small" style={{ justifySelf: 'start' }} aria-expanded={open} onClick={() => setOpen(!open)}>{open ? t.common.close : `${t.plan.steps} · ${t.plan.feedback} (${plan.feedback.length})`}</button>}
      {open && (
        <>
          <div>
            {plan.steps.map((s) => <CheckItem key={s.id} checked={s.done} disabled={plan.status === 'done'} onChange={() => update((db) => toggleStep(db, plan, s.id))}>{tx(s.text)}</CheckItem>)}
            {plan.status !== 'done' && <div style={{ marginTop: 8 }}><QuickAdd placeholder={t.plan.addStep} onAdd={(text) => update((db) => savePlan(db, { ...plan, steps: [...plan.steps, { id: uid('s'), text, done: false }] }))} /></div>}
          </div>
          <section className="stack">
            <h4>{t.plan.feedback}</h4>
            {!plan.feedback.length && <p className="small muted">{t.plan.feedbackEmpty}</p>}
            {plan.feedback.map((f) => { const a = byId(f.authorId); return <div key={f.id} className="feedback">{a && <Avatar person={a} size={34} />}<div><p>{tx(f.text)}</p><span className="xs muted">{a?.first} · {ago(f.date)}</span></div></div> })}
            <QuickAdd placeholder={t.plan.feedbackPlaceholder} onAdd={(text) => update((db) => savePlan(db, { ...plan, feedback: [...plan.feedback, { id: uid('f'), authorId: me.id, date: new Date().toISOString(), text }] }))} />
          </section>
          <footer className="row row--wrap">
            {plan.status !== 'done' && <Button small variant="primary" icon={<Check size={16} />} onClick={() => { update((db) => completePlan(db, plan)); toast(t.plan.completed) }}>{t.plan.complete}</Button>}
            {plan.status === 'active' && <Button small variant="ghost" icon={<Pause size={15} />} onClick={() => status('paused')}>{t.plan.pause}</Button>}
            {plan.status === 'paused' && <Button small variant="ghost" icon={<Play size={15} />} onClick={() => status('active')}>{t.plan.resume}</Button>}
            {plan.status === 'done' && <Button small variant="ghost" icon={<RotateCcw size={15} />} onClick={() => status('active')}>{t.plan.reopen}</Button>}
            {author && <span className="xs muted">{fill(t.plan.by, { name: author.first })}</span>}
          </footer>
        </>
      )}
    </article>
  )
}
