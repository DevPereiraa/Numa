/** Business rules that touch more than one collection. Pure: database in, database out. */
import type { CareerGoal, Database, JourneyEvent, Plan } from '@/types'
import { uid } from '@/utils/id'
import { upsert } from '@/utils/list'

const now = () => new Date().toISOString()

const addJourney = (db: Database, personId: string, event: Omit<JourneyEvent, 'id'>): Database => ({
  ...db,
  people: db.people.map((p) => (p.id === personId ? { ...p, journey: [...p.journey, { ...event, id: uid('j') }] } : p)),
})

export const savePlan = (db: Database, plan: Plan): Database => ({ ...db, plans: upsert(db.plans, { ...plan, updatedAt: now() }) })

export const toggleStep = (db: Database, plan: Plan, stepId: string): Database =>
  savePlan(db, {
    ...plan,
    steps: plan.steps.map((s) => (s.id === stepId ? { ...s, done: !s.done, doneAt: s.done ? undefined : now() } : s)),
  })

export const completePlan = (db: Database, plan: Plan): Database =>
  addJourney(savePlan(db, { ...plan, status: 'done' }), plan.personId, { type: 'goal', date: now(), title: plan.title })

export const completeGoal = (db: Database, goal: CareerGoal): Database =>
  addJourney({ ...db, goals: upsert(db.goals, { ...goal, done: true }) }, goal.personId, { type: 'goal', date: now(), title: goal.title })

export const planProgress = (plan: Plan) =>
  plan.steps.length ? plan.steps.filter((s) => s.done).length / plan.steps.length : plan.status === 'done' ? 1 : 0
