import {
  BookOpenText, Building2, CalendarClock, ChartNoAxesColumn, CircleUserRound, Home, Mic, Network, Settings2, Shapes, Smile, Sparkle, Sprout, Users, UsersRound, HeartHandshake,
  type LucideIcon,
} from 'lucide-react'
import type { Dictionary } from '@/locales/en'
import type { Mode } from '@/types'

export type GroupKey = 'personal' | 'people' | 'management' | 'workspace'
export interface NavPage { path: string; label: keyof Dictionary['nav']; icon: LucideIcon; managementOnly?: boolean }

const P = {
  profile: { path: '/profile', label: 'profile', icon: CircleUserRound },
  mood: { path: '/mood', label: 'mood', icon: Smile },
  development: { path: '/development', label: 'development', icon: Sprout },
  voice: { path: '/voice', label: 'voice', icon: Mic },
  journal: { path: '/journal', label: 'journal', icon: BookOpenText },
  directory: { path: '/people', label: 'directory', icon: Users },
  teams: { path: '/teams', label: 'teams', icon: UsersRound },
  skills: { path: '/skills', label: 'skills', icon: Shapes },
  connections: { path: '/connections', label: 'connections', icon: Network },
  insights: { path: '/insights', label: 'insights', icon: ChartNoAxesColumn, managementOnly: true },
  oneOnOnes: { path: '/one-on-ones', label: 'oneOnOnes', icon: CalendarClock },
  plans: { path: '/plans', label: 'plans', icon: Sparkle, managementOnly: true },
  recognition: { path: '/recognition', label: 'recognition', icon: HeartHandshake },
  overview: { path: '/overview', label: 'overview', icon: Home },
  organization: { path: '/organization', label: 'organization', icon: Building2 },
  settings: { path: '/settings', label: 'settings', icon: Settings2 },
} satisfies Record<string, NavPage>

const personal: NavPage[] = [P.profile, P.mood, P.development, P.voice, P.journal]
const people: NavPage[] = [P.directory, P.teams, P.skills, P.connections]
const workspace: NavPage[] = [P.overview, P.organization, P.settings]

/** Employees reach recognition and one-on-ones through People; managers through Management. */
export const navFor = (mode: Mode): { key: GroupKey; pages: NavPage[] }[] =>
  mode === 'management'
    ? [
        { key: 'personal', pages: personal },
        { key: 'people', pages: people },
        { key: 'management', pages: [P.insights, P.oneOnOnes, P.plans, P.recognition] },
        { key: 'workspace', pages: workspace },
      ]
    : [
        { key: 'personal', pages: personal },
        { key: 'people', pages: [...people, P.recognition, P.oneOnOnes] },
        { key: 'workspace', pages: workspace },
      ]

export const mobileTabs = (mode: Mode): NavPage[] =>
  mode === 'management' ? [P.profile, P.directory, P.insights, P.oneOnOnes] : [P.profile, P.mood, P.directory, P.recognition]

export const matches = (path: string, page: NavPage) => path === page.path || path.startsWith(`${page.path}/`)
