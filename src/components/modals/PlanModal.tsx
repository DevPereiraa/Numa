import { useState } from 'react'
import { X } from 'lucide-react'
import { addDays } from 'date-fns'
import { QuickAdd } from '@/components/forms/ItemList'
import { Button, Field, fullName, IconButton, Input, Modal, SaveFooter, Select, Textarea } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { keepText, useI18n } from '@/hooks/useI18n'
import { SKILLS } from '@/mocks/catalog'
import { savePlan } from '@/services/mutations'
import type { Person, Plan } from '@/types'
import { uid } from '@/utils/id'
import { without } from '@/utils/list'

/** Creates or edits a plan. `people` lists who it can be for; the owner page passes only the owner. */
export function PlanModal({ plan, people, onClose }: { plan?: Plan; people: Person[]; onClose: () => void }) {
  const { me, update } = useData()
  const { t, tx, lang, skill, compare } = useI18n()
  const toast = useToast()
  const [f, setF] = useState({
    personId: plan?.personId ?? people[0]?.id ?? me.id, title: tx(plan?.title), description: tx(plan?.description), skillId: plan?.skillId ?? '',
    due: (plan?.due ?? addDays(new Date(), 90).toISOString()).slice(0, 10), visibility: plan?.visibility ?? ('management' as Plan['visibility']), steps: plan?.steps ?? [],
  })
  const [tried, setTried] = useState(false)
  const own = f.personId === me.id
  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }))
  const submit = () => {
    setTried(true)
    if (!f.title.trim() || !f.due) return
    const now = new Date().toISOString()
    const next: Plan = {
      ...(plan ?? { id: uid('p'), createdBy: me.id, createdAt: now, status: 'active', feedback: [] }),
      personId: f.personId, title: keepText(plan?.title, f.title, lang), description: keepText(plan?.description, f.description, lang), skillId: f.skillId || undefined,
      due: new Date(`${f.due}T12:00:00`).toISOString(), visibility: own ? f.visibility : 'management', steps: f.steps, updatedAt: now,
    }
    update((db) => savePlan(db, next))
    toast(plan ? t.plan.updatedToast : t.plan.created)
    onClose()
  }
  const remove = () => {
    update((db) => ({ ...db, plans: without(db.plans, plan!.id) }))
    toast(t.common.deleted)
    onClose()
  }
  return (
    <Modal title={plan ? t.plan.edit : t.development.newPlan} onClose={onClose} onSubmit={submit} footer={<SaveFooter onClose={onClose} extra={plan && (own || plan.createdBy === me.id) && <Button variant="ghost" onClick={remove}>{t.common.delete}</Button>} />}>
      <div className="form">
        {!plan && people.length > 1 && <Field label={t.plan.person}><Select value={f.personId} onChange={(personId) => set({ personId })} options={people.map((p) => ({ value: p.id, label: fullName(p) }))} /></Field>}
        <Field label={t.plan.title} error={tried && !f.title.trim() ? t.common.required : undefined}><Input value={f.title} maxLength={90} onChange={(e) => set({ title: e.target.value })} /></Field>
        <Field label={t.common.description}><Textarea value={f.description} maxLength={400} onChange={(e) => set({ description: e.target.value })} /></Field>
        <div className="form__pair">
          <Field label={t.plan.skill}><Select value={f.skillId} onChange={(skillId) => set({ skillId })} options={[{ value: '', label: t.plan.noSkill }, ...Object.keys(SKILLS).sort((a, b) => compare(skill(a), skill(b))).map((id) => ({ value: id, label: skill(id) }))]} /></Field>
          <Field label={t.common.due}><Input type="date" value={f.due} onChange={(e) => set({ due: e.target.value })} /></Field>
        </div>
        <div className="stack">
          <span className="label">{t.plan.steps}</span>
          {f.steps.map((s) => (
            <div key={s.id} className="inline-form"><Input aria-label={t.plan.stepPlaceholder} value={tx(s.text)} maxLength={120} onChange={(e) => set({ steps: f.steps.map((x) => (x.id === s.id ? { ...x, text: e.target.value } : x)) })} /><IconButton small look="plain" tip="none" label={t.common.remove} onClick={() => set({ steps: without(f.steps, s.id) })}><X size={16} /></IconButton></div>
          ))}
          <QuickAdd placeholder={t.plan.stepPlaceholder} onAdd={(text) => set({ steps: [...f.steps, { id: uid('s'), text, done: false }] })} />
        </div>
        {own && <Field label={t.plan.visibleTo}><Select value={f.visibility} onChange={(v) => set({ visibility: v as Plan['visibility'] })} options={[{ value: 'management', label: `${t.privacy.management}: ${t.privacy.managementText}` }, { value: 'private', label: `${t.privacy.private}: ${t.privacy.privateText}` }]} /></Field>}
      </div>
    </Modal>
  )
}
