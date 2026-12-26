import { useState } from 'react'
import { addDays, isBefore, parseISO } from 'date-fns'
import { Plus } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlanModal } from '@/components/modals/PlanModal'
import { PlanCard } from '@/components/skills/PlanCard'
import { Button, EmptyState, fullName, Select, Tabs } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useI18n } from '@/hooks/useI18n'
import { canSeePlan } from '@/services/privacy'
import type { Plan, PlanStatus } from '@/types'

export default function DevelopmentPlans() {
  const { t, compare } = useI18n()
  const { db, reports } = useData()
  const [status, setStatus] = useState<PlanStatus | 'all'>('active')
  const [person, setPerson] = useState('')
  const [editing, setEditing] = useState<Plan | 'new' | null>(null)
  const people = [...reports].sort((a, b) => compare(fullName(a), fullName(b)))
  const visible = db.plans.filter((p) => reports.some((r) => r.id === p.personId) && canSeePlan(p, 'manager'))
  const plans = visible.filter((p) => (status === 'all' || p.status === status) && (!person || p.personId === person)).sort((a, b) => a.due.localeCompare(b.due))
  const active = visible.filter((p) => p.status === 'active')
  const stats: [number, string][] = [[active.length, t.plans.activeCount], [active.filter((p) => isBefore(parseISO(p.due), addDays(new Date(), 30))).length, t.plans.soonCount], [visible.filter((p) => p.status === 'done').length, t.plans.doneCount]]
  return (
    <>
      <PageHeader title={t.plans.title} lead={t.plans.lead}><Button variant="primary" icon={<Plus size={17} />} disabled={!people.length} onClick={() => setEditing('new')}>{t.development.newPlan}</Button></PageHeader>
      <ul className="figures">{stats.map(([n, label]) => <li key={label}><strong>{n}</strong><span>{label}</span></li>)}</ul>
      <div className="row row--between row--wrap" style={{ margin: '28px 0 18px' }}>
        <Tabs label={t.common.status} value={status} onChange={setStatus} items={[{ value: 'active', label: t.plan.active }, { value: 'paused', label: t.plan.paused }, { value: 'done', label: t.plan.done }, { value: 'all', label: t.common.all }]} />
        <div style={{ minWidth: 230 }}><Select aria-label={t.plan.person} value={person} onChange={setPerson} options={[{ value: '', label: t.plans.allPeople }, ...people.map((p) => ({ value: p.id, label: fullName(p) }))]} /></div>
      </div>
      {plans.length ? <div className="plans">{plans.map((p) => <PlanCard key={p.id} plan={p} showPerson onEdit={() => setEditing(p)} />)}</div> : <EmptyState title={t.plans.empty} text={t.plans.emptyText} />}
      {editing && <PlanModal people={people} plan={editing === 'new' ? undefined : editing} onClose={() => setEditing(null)} />}
    </>
  )
}
