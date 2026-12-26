export type Lang = 'en' | 'pt' | 'es'
/** Text authored for the demo in every interface language. */
export type Localized = Record<Lang, string>
/** Anything a person typed stays exactly as typed (string); demo content is Localized. */
export type Text = string | Localized

export type Visibility = 'private' | 'shared' | 'organization' | 'management'
/** Relationship between who is looking and whose information it is. */
export type Audience = 'self' | 'manager' | 'team' | 'org'
export type Mode = 'employee' | 'management'
export type Access = 'employee' | 'manager' | 'people'

export type SectionKey =
  | 'intro' | 'values' | 'mood' | 'skills' | 'preferences' | 'workStyle'
  | 'bringNeed' | 'voice' | 'goals' | 'journey'

export type Tone = 'lilac' | 'sky' | 'pink' | 'yellow' | 'mint' | 'peach'

export type DepartmentId = 'design' | 'engineering' | 'product' | 'marketing' | 'people'
export type SkillCategory =
  | 'design' | 'engineering' | 'product' | 'marketing'
  | 'business' | 'leadership' | 'communication' | 'research'

export type SkillKind = 'technical' | 'soft' | 'expertise'
export type SkillLevel = 1 | 2 | 3 | 4
export interface PersonSkill { id: string; level: SkillLevel; kind: SkillKind }
export interface LearningSkill { id: string; state: 'want' | 'developing' }

export type Availability = 'available' | 'focus' | 'mentoring' | 'away'
export type HoursPreference = 'early' | 'standard' | 'late' | 'flexible'
export type CollabStyle = 'pairing' | 'workshops' | 'written' | 'independent'
export type SpectrumKey = 'communication' | 'collaboration' | 'environment' | 'feedback'
/** Each spectrum goes from 0 (left pole) to 100 (right pole). */
export interface WorkPreferences extends Record<SpectrumKey, number> { hours: HoursPreference; style: CollabStyle }

export type WorkStyleKey = 'best' | 'motivated' | 'feedback' | 'collaboration' | 'know'
export type BringKind = 'knowledge' | 'experience' | 'skill' | 'contribution' | 'topic'
export type NeedKind = 'learn' | 'support' | 'mentorship' | 'opportunity' | 'experience'
export interface BringItem { id: string; kind: BringKind; text: Text }
export interface NeedItem { id: string; kind: NeedKind; text: Text }

export type JourneyType = 'joined' | 'role' | 'project' | 'achievement' | 'learning' | 'recognition' | 'goal' | 'milestone'
export interface JourneyEvent { id: string; type: JourneyType; date: string; title: Text; text?: Text }

export interface VoiceIntro {
  kind: 'demo' | 'recorded' | 'text'
  duration: number
  peaks: number[]
  transcript: Text
}

export type HairStyle =
  | 'bun' | 'long' | 'bob' | 'crop' | 'curls' | 'buzz' | 'fringe' | 'scarf' | 'bald' | 'locs' | 'quiff' | 'waves'
export interface Look {
  skin: number
  hair: HairStyle
  hairColor: string
  top: 'shirt' | 'tee' | 'turtle' | 'blazer'
  topColor: string
  glasses?: 'round' | 'square'
  beard?: 'stubble' | 'full'
  freckles?: boolean
  earrings?: boolean
  lips?: string
  scarfColor?: string
  tone: Tone
}

export interface Person {
  id: string
  first: string
  last: string
  role: Text
  departmentId: DepartmentId
  teamId: string
  managerId?: string
  access: Access
  location: string
  joined: string
  email: string
  headline: Text
  intro: Text
  availability: Availability
  values: string[]
  skills: PersonSkill[]
  learning: LearningSkill[]
  preferences?: WorkPreferences
  workStyle: Partial<Record<WorkStyleKey, Text>>
  bring: BringItem[]
  need: NeedItem[]
  interests: string[]
  mentor: boolean
  look: Look
  photo?: string
  voice?: VoiceIntro
  journey: JourneyEvent[]
  visibility: Record<SectionKey, Visibility>
}

export interface TeamGoal { id: string; text: Text; done: boolean }
export interface Team { id: string; name: string; leadId: string; tone: Tone; purpose: Text; goals: TeamGoal[] }

export type MoodKey = 'joyful' | 'calm' | 'motivated' | 'focused' | 'proud' | 'curious' | 'tired' | 'anxious'
export type InfluenceKey = 'people' | 'work' | 'meetings' | 'rest' | 'health' | 'home' | 'learning' | 'recognition' | 'deadline'
export interface MoodEntry {
  id: string
  personId: string
  date: string
  feelings: { key: MoodKey; intensity: number }[]
  energy: number
  motivation: number
  influences: InfluenceKey[]
  note?: Text
}

export type Horizon = 'short' | 'mid' | 'long'
export interface CareerGoal { id: string; personId: string; horizon: Horizon; title: Text; done: boolean }

export type PlanStatus = 'active' | 'paused' | 'done'
export interface PlanStep { id: string; text: Text; done: boolean; doneAt?: string }
export interface PlanFeedback { id: string; authorId: string; date: string; text: Text }
export interface Plan {
  id: string
  personId: string
  createdBy: string
  title: Text
  description: Text
  skillId?: string
  steps: PlanStep[]
  due: string
  status: PlanStatus
  createdAt: string
  updatedAt: string
  visibility: 'private' | 'management'
  feedback: PlanFeedback[]
}

export type NoteVisibility = 'private' | 'shared' | 'management'
export interface MeetingNote { id: string; authorId: string; date: string; text: Text; visibility: NoteVisibility }
export interface MeetingItem { id: string; text: Text; done: boolean; ownerId?: string }
export interface Meeting {
  id: string
  title: Text
  hostId: string
  participantIds: string[]
  date: string
  topics: MeetingItem[]
  notes: MeetingNote[]
  nextSteps: MeetingItem[]
  completed: boolean
}

export interface Recognition {
  id: string
  fromId: string
  toId: string
  valueId: string
  message: Text
  date: string
  cheers: string[]
}

export interface Note {
  id: string
  personId: string
  kind: 'note' | 'entry'
  date: string
  title?: Text
  text: Text
  tone: Tone
  visibility: Visibility
}

export interface OrgValue { id: string; name: Text; description: Text; tone: Tone; related: string[] }
export interface Organization {
  name: string
  description: Text
  mission: Text
  vision: Text
  founded: number
  logo?: string
  values: OrgValue[]
}

export interface SkillCollection { id: string; name: Text; skillIds: string[]; createdBy: string }
export interface InterestGroup { id: string; name: Text; description: Text; tone: Tone; members: string[] }

export type NotificationKey = 'recognition' | 'oneOnOnes' | 'plans' | 'checkIn'
export interface UserSettings {
  notifications: Record<NotificationKey, boolean>
  includeInAggregates: boolean
  suggestConnections: boolean
  readNotifications: string[]
}

export interface Database {
  version: number
  people: Person[]
  teams: Team[]
  org: Organization
  moods: MoodEntry[]
  goals: CareerGoal[]
  plans: Plan[]
  meetings: Meeting[]
  recognitions: Recognition[]
  notes: Note[]
  collections: SkillCollection[]
  groups: InterestGroup[]
  settings: Record<string, UserSettings>
}
