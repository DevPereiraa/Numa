import { subDays } from 'date-fns'
import type {
  BringKind, JourneyType, LearningSkill, Localized, NeedKind, Person, PersonSkill, SectionKey, SkillKind, SkillLevel, Visibility, WorkPreferences,
} from '@/types'
import { speechPeaks } from '@/utils/random'
import { l } from './catalog'

export const daysAgo = (n: number, hour = 10) => {
  const d = subDays(new Date(), n)
  d.setHours(hour, 0, 0, 0)
  return d.toISOString()
}

const KINDS: Record<string, SkillKind> = { t: 'technical', s: 'soft', e: 'expertise' }
/** 't:react:4' → technical skill, level 4 */
const skill = (code: string): PersonSkill => {
  const [k, id, level] = code.split(':')
  return { id, kind: KINDS[k], level: Number(level) as SkillLevel }
}
/** '+motion' is being developed, 'motion' is a wish */
const learn = (code: string): LearningSkill =>
  code.startsWith('+') ? { id: code.slice(1), state: 'developing' } : { id: code, state: 'want' }

/** Work preferences as [communication, collaboration, environment, feedback, hours, style] */
type PrefTuple = [number, number, number, number, WorkPreferences['hours'], WorkPreferences['style']]

export interface PersonSeed
  extends Omit<Person, 'skills' | 'learning' | 'preferences' | 'bring' | 'need' | 'journey' | 'visibility' | 'voice' | 'joined' | 'email' | 'mentor' | 'access'> {
  access?: Person['access']
  mentor?: boolean
  joinedDays: number
  skills: string[]
  learning: string[]
  preferences: PrefTuple
  bring: [BringKind, Localized][]
  need: [NeedKind, Localized][]
  journey: [JourneyType, number, Localized, Localized?][]
  voice?: [number, Localized]
  visibility?: Partial<Record<SectionKey, Visibility>>
}

const DEFAULT_VISIBILITY: Record<SectionKey, Visibility> = {
  intro: 'organization', values: 'organization', skills: 'organization', workStyle: 'organization',
  bringNeed: 'organization', journey: 'organization', preferences: 'shared', goals: 'management',
  mood: 'private', voice: 'private',
}

export function person(seed: PersonSeed): Person {
  const { joinedDays, skills, learning, preferences: p, bring, need, journey, voice, visibility, access, mentor, ...rest } = seed
  return {
    ...rest,
    access: access ?? 'employee',
    mentor: mentor ?? false,
    joined: daysAgo(joinedDays),
    email: `${seed.first}.${seed.last}`.normalize('NFD').replace(/[^\w.]/g, '').toLowerCase() + '@numa.studio',
    skills: skills.map(skill),
    learning: learning.map(learn),
    preferences: { communication: p[0], collaboration: p[1], environment: p[2], feedback: p[3], hours: p[4], style: p[5] },
    bring: bring.map(([kind, text], i) => ({ id: `${seed.id}-b${i}`, kind, text })),
    need: need.map(([kind, text], i) => ({ id: `${seed.id}-n${i}`, kind, text })),
    journey: [
      { id: `${seed.id}-j`, type: 'joined' as const, date: daysAgo(joinedDays), title: l('First day at Numa Studio', 'Primeiro dia na Numa Studio', 'Primer día en Numa Studio') },
      ...journey.map(([type, days, title, text], i) => ({ id: `${seed.id}-j${i}`, type, date: daysAgo(days), title, text })),
    ],
    voice: voice && { kind: 'demo', duration: voice[0], transcript: voice[1], peaks: speechPeaks(seed.id) },
    visibility: { ...DEFAULT_VISIBILITY, ...visibility },
  }
}
