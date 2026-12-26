import type { Person } from '@/types'

export interface Suggestion { person: Person; reasons: string[] }
type Can = (owner: Person, section: 'skills' | 'intro') => boolean

/**
 * Suggestions built only from sections each person shares with the viewer.
 * Results are matches with a stated reason, never a score of the person.
 */
export function suggest(me: Person, others: Person[], can: Can) {
  const open = others.filter((p) => can(p, 'skills'))
  const wants = me.learning.map((s) => s.id)
  const knows = me.skills.filter((s) => s.level >= 3).map((s) => s.id)
  const mine = new Set(me.skills.map((s) => s.id))
  const pick = (list: Person[], reasons: (p: Person) => string[], limit = 4): Suggestion[] =>
    list
      .map((person) => ({ person, reasons: reasons(person) }))
      .filter((s) => s.reasons.length)
      .sort((a, b) => b.reasons.length - a.reasons.length || a.person.first.localeCompare(b.person.first))
      .slice(0, limit)

  return {
    learnFrom: pick(open, (p) => p.skills.filter((s) => s.level >= 3 && wants.includes(s.id)).map((s) => s.id)),
    helpWith: pick(open, (p) => p.learning.filter((s) => knows.includes(s.id)).map((s) => s.id)),
    similar: pick(others.filter((p) => can(p, 'intro')), (p) => p.interests.filter((i) => me.interests.includes(i))),
    complementary: pick(
      open.filter((p) => p.departmentId !== me.departmentId),
      (p) => p.skills.filter((s) => s.level === 4 && !mine.has(s.id)).map((s) => s.id).slice(0, 3),
    ),
    mentors: open.filter((p) => p.mentor),
  }
}
