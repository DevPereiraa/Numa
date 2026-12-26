import { useState } from 'react'
import { ArrowRight, Check, Plus, X } from 'lucide-react'
import { QuickAdd } from '@/components/forms/ItemList'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlanModal } from '@/components/modals/PlanModal'
import { JourneyModal, SkillsModal } from '@/components/modals/ProfileModals'
import { JOURNEY_TONE } from '@/components/profile/Journey'
import { PlanCard } from '@/components/skills/PlanCard'
import { Button, Card, EmptyState, IconButton, SectionHead, SectionVisibility } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { fill, keepText, useI18n } from '@/hooks/useI18n'
import { completeGoal } from '@/services/mutations'
import type { CareerGoal, Horizon, JourneyEvent, JourneyType, Plan, Tone } from '@/types'
import { uid } from '@/utils/id'
import { upsert, without } from '@/utils/list'

const HORIZONS: [Horizon, Tone][] = [['short', 'yellow'], ['mid', 'peach'], ['long', 'pink']]
const ACHIEVEMENTS: JourneyType[] = ['achievement', 'learning', 'project', 'recognition', 'goal']

export default function MyDevelopment() {
  const { t, tx, date, skill } = useI18n()
  const { db, me, update, updatePerson } = useData()
  const toast = useToast()
  const [plan, setPlan] = useState<Plan | 'new' | null>(null)
  const [moment, setMoment] = useState<JourneyEvent | 'new' | null>(null)
  const [skills, setSkills] = useState(false)
  const goals = db.goals.filter((g) => g.personId === me.id)
  const plans = db.plans.filter((p) => p.personId === me.id).sort((a, b) => Number(a.status === 'done') - Number(b.status === 'done') || a.due.localeCompare(b.due))
  const achievements = me.journey.filter((e) => ACHIEVEMENTS.includes(e.type)).sort((a, b) => b.date.localeCompare(a.date))

  const advance = (id: string, from: 'want' | 'developing') => updatePerson(me.id, (p) =>
    from === 'want'
      ? { learning: p.learning.map((s) => (s.id === id ? { ...s, state: 'developing' as const } : s)) }
      : { learning: without(p.learning, id), skills: upsert(p.skills, { id, level: 3, kind: p.skills.find((s) => s.id === id)?.kind ?? 'technical' }) })

  const columns = [
    { key: 'want' as const, tone: 'sky', items: me.learning.filter((s) => s.state === 'want') },
    { key: 'developing' as const, tone: 'lilac', items: me.learning.filter((s) => s.state === 'developing') },
    { key: 'consolidated' as const, tone: 'mint', items: me.skills.filter((s) => s.level >= 3) },
  ]
  return (
    <>
      <PageHeader title={t.development.title} lead={t.development.lead} />
      <SectionHead title={t.development.goals}><SectionVisibility section="goals" /></SectionHead>
      <div className="horizons">
        {HORIZONS.map(([h, tone]) => (
          <Card key={h} tone={tone}>
            <h3>{t.development[h]}</h3>
            <ul>{goals.filter((g) => g.horizon === h).map((g) => (
              <GoalItem key={g.id} goal={g} onDone={() => { update((d) => completeGoal(d, g)); toast(t.development.goalReached) }} />
            ))}</ul>
            <QuickAdd placeholder={t.development.goalPlaceholder} onAdd={(title) => { update((d) => ({ ...d, goals: [...d.goals, { id: uid('g'), personId: me.id, horizon: h, title, done: false }] })); toast(t.development.goalAdded) }} />
          </Card>
        ))}
      </div>

      <section className="block">
        <SectionHead title={t.development.plan}><Button small variant="primary" icon={<Plus size={16} />} onClick={() => setPlan('new')}>{t.development.newPlan}</Button></SectionHead>
        {!plans.length && <EmptyState title={t.development.planEmpty} text={t.development.planEmptyText} />}
        <div className="plans">{plans.map((p) => <PlanCard key={p.id} plan={p} onEdit={() => setPlan(p)} />)}</div>
      </section>

      <div className="grid stretch block">
        <Card look="panel" className="c7">
          <SectionHead title={t.development.areas} text={t.development.areasText}><IconButton small label={t.profile.addSkill} tip="none" onClick={() => setSkills(true)}><Plus size={17} /></IconButton></SectionHead>
          <div className="areas">{columns.map((c) => (
            <div key={c.key}>
              <h3 className="row"><i className={`dot tone-${c.tone}`} />{t.development[c.key]}</h3>
              {!c.items.length && <p className="small muted">{t.development.emptyColumn}</p>}
              <ul>{c.items.map((s) => <li key={s.id}>{skill(s.id)}{c.key !== 'consolidated' && <IconButton small look="plain" tip="none" label={fill(t.development.moveOn, { skill: skill(s.id) })} onClick={() => advance(s.id, c.key as 'want')}><ArrowRight size={16} /></IconButton>}</li>)}</ul>
            </div>))}
          </div>
        </Card>
        <Card className="c5">
          <SectionHead title={t.development.achievements}><IconButton small label={t.development.addAchievement} tip="none" onClick={() => setMoment('new')}><Plus size={17} /></IconButton></SectionHead>
          {!achievements.length && <p className="muted">{t.development.achievementsEmpty}</p>}
          <ul className="wins">{achievements.map((e) => <li key={e.id}><button type="button" onClick={() => setMoment(e)}><i className={`dot tone-${JOURNEY_TONE[e.type]}`} /><span><strong>{tx(e.title)}</strong><span className="xs muted">{t.journeyType[e.type]} · {date(e.date, 'month')}</span></span></button></li>)}</ul>
        </Card>
      </div>
      {plan && <PlanModal people={[me]} plan={plan === 'new' ? undefined : plan} onClose={() => setPlan(null)} />}
      {moment && <JourneyModal preset="achievement" event={moment === 'new' ? undefined : moment} onClose={() => setMoment(null)} />}
      {skills && <SkillsModal onClose={() => setSkills(false)} />}
    </>
  )
}

function GoalItem({ goal, onDone }: { goal: CareerGoal; onDone: () => void }) {
  const { t, tx, lang } = useI18n()
  const { update } = useData()
  const [draft, setDraft] = useState<string | null>(null)
  const save = () => {
    if (draft?.trim()) update((d) => ({ ...d, goals: upsert(d.goals, { ...goal, title: keepText(goal.title, draft, lang) }) }))
    setDraft(null)
  }
  return (
    <li data-done={goal.done}>
      {draft !== null
        ? <input className="input" autoFocus value={draft} aria-label={t.common.edit} onChange={(e) => setDraft(e.target.value)} onBlur={save} onKeyDown={(e) => { if (e.key === 'Enter') save(); if (e.key === 'Escape') setDraft(null) }} />
        : <button type="button" className="goal__text" title={t.common.edit} onClick={() => setDraft(tx(goal.title))}>{tx(goal.title)}</button>}
      {goal.done ? <Check size={19} aria-label={t.common.done} /> : <IconButton small tip="none" label={`${t.development.goalDone}: ${tx(goal.title)}`} onClick={onDone}><Check size={16} /></IconButton>}
      <IconButton small look="plain" tip="none" label={`${t.common.delete}: ${tx(goal.title)}`} onClick={() => update((d) => ({ ...d, goals: without(d.goals, goal.id) }))}><X size={15} /></IconButton>
    </li>
  )
}
