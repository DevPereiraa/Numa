import { addDays, format, parseISO, startOfWeek, subWeeks } from 'date-fns'
import { CATEGORIES, SKILLS } from '@/mocks/catalog'
import type { Audience, Database, Meeting, Person, SkillCategory, SpectrumKey } from '@/types'
import { countBy, mean } from '@/utils/list'
import { moodSummary, withinDays } from './mood'
import { allows, MIN_GROUP } from './privacy'

const SPECTRA: SpectrumKey[] = ['communication', 'collaboration', 'environment', 'feedback']

/** Everything the Team Insights page shows. Only group-level numbers leave this function. */
export function teamInsights(db: Database, group: Person[], audience: (p: Person) => Audience) {
  const ids = new Set(group.map((p) => p.id))
  const sees = (p: Person, key: keyof Person['visibility']) => allows(p.visibility[key], audience(p))
  const optedIn = group.filter((p) => db.settings[p.id]?.includeInAggregates)
  const optedIds = new Set(optedIn.map((p) => p.id))
  const moods = db.moods.filter((m) => optedIds.has(m.personId))

  const joinedMeeting = (m: Meeting, id: string) => m.participantIds.includes(id) && m.completed && withinDays(m.date, 30)
  const active = group.filter(
    (p) =>
      moods.some((m) => m.personId === p.id && withinDays(m.date, 30)) ||
      db.meetings.some((m) => joinedMeeting(m, p.id)) ||
      db.recognitions.some((r) => r.fromId === p.id && withinDays(r.date, 30)),
  )

  const plans = db.plans.filter((p) => ids.has(p.personId) && p.visibility === 'management')
  const steps = plans.flatMap((p) => p.steps)
  const goals = db.goals.filter((g) => {
    const owner = group.find((p) => p.id === g.personId)
    return owner && sees(owner, 'goals')
  })
  const withSkills = group.filter((p) => sees(p, 'skills'))
  const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
  const weeks = Array.from({ length: 5 }, (_, i) => subWeeks(weekStart, 4 - i))
  const monthsBack = Array.from({ length: 9 }, (_, i) => subWeeks(new Date(), (8 - i) * 2))

  const recent = moods.filter((m) => withinDays(m.date, 14))
  const contributors = new Set(recent.map((m) => m.personId)).size
  const large = optedIn.length >= MIN_GROUP

  const preferences = group.filter((p) => p.preferences && sees(p, 'preferences')).map((p) => p.preferences!)

  return {
    engagement: group.length ? active.length / group.length : 0,
    participation: large ? new Set(moods.filter((m) => withinDays(m.date, 7)).map((m) => m.personId)).size / optedIn.length : null,
    development: steps.length ? steps.filter((s) => s.done).length / steps.length : 0,
    planCount: plans.length,
    recognition: db.recognitions.filter((r) => ids.has(r.toId) && withinDays(r.date, 30)).length,
    goals: { done: goals.filter((g) => g.done).length, total: goals.length },
    skills: CATEGORIES.map((category) => ({
      category,
      people: withSkills.filter((p) => p.skills.some((s) => SKILLS[s.id]?.category === category)).length,
    })).sort((a, b) => b.people - a.people),
    learning: countBy(withSkills.flatMap((p) => p.learning), (s) => s.id).slice(0, 6),
    stepsOverTime: monthsBack.map((d) => ({
      date: d.toISOString(),
      steps: steps.filter((s) => s.doneAt && parseISO(s.doneAt) <= d).length,
    })),
    checkIns: large
      ? weeks.map((w) => ({
          date: w.toISOString(),
          people: new Set(moods.filter((m) => parseISO(m.date) >= w && parseISO(m.date) < addDays(w, 7)).map((m) => m.personId)).size,
        }))
      : null,
    optedIn: optedIn.length,
    preferences: preferences.length >= 2 ? SPECTRA.map((key) => ({ key, value: Math.round(mean(preferences.map((p) => p[key]))) })) : [],
    /** null when the group is too small to protect individuals */
    feelings: contributors >= MIN_GROUP ? moodSummary(recent) : null,
  }
}

/** Shared skills per area for one group of people. */
export function composition(people: Person[]) {
  const all = people.flatMap((p) => p.skills)
  const byCategory = countBy(all.filter((s) => SKILLS[s.id]), (s) => SKILLS[s.id].category) as [SkillCategory, number][]
  return { byCategory, total: byCategory.reduce((n, [, c]) => n + c, 0), top: countBy(all, (s) => s.id) }
}

export const dayKey = (iso: string) => format(parseISO(iso), 'yyyy-MM-dd')
