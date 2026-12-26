/**
 * Simulated permissions. These rules shape what the demo interface shows; they
 * are not a security boundary, since all data lives in this browser.
 */
import type { Audience, Meeting, MeetingNote, Mode, Note, Person, Plan, SectionKey, Visibility } from '@/types'

const ALLOWED: Record<Visibility, Audience[]> = {
  private: ['self'],
  management: ['self', 'manager'],
  shared: ['self', 'manager', 'team'],
  organization: ['self', 'manager', 'team', 'org'],
}

export const allows = (visibility: Visibility, audience: Audience) => ALLOWED[visibility].includes(audience)

/** True when `viewer` manages `person`, directly or through the reporting line. */
export function manages(viewer: Person, person: Person, people: Person[]): boolean {
  if (viewer.id === person.id) return false
  if (viewer.access === 'people') return true
  let current: Person | undefined = person
  for (let hops = 0; current?.managerId && hops < 6; hops++) {
    if (current.managerId === viewer.id) return true
    const next: string = current.managerId
    current = people.find((p) => p.id === next)
  }
  return false
}

/** Management-level access only applies while the management experience is on. */
export function audienceFor(viewer: Person, owner: Person, mode: Mode, people: Person[]): Audience {
  if (viewer.id === owner.id) return 'self'
  if (mode === 'management' && manages(viewer, owner, people)) return 'manager'
  if (viewer.teamId === owner.teamId || owner.managerId === viewer.id) return 'team'
  return 'org'
}

export const canSeeSection = (owner: Person, section: SectionKey, audience: Audience) =>
  allows(owner.visibility[section], audience)

export const canSeeNote = (note: Note, audience: Audience) => allows(note.visibility, audience)

export const canSeePlan = (plan: Plan, audience: Audience) => allows(plan.visibility, audience)

export const canSeeMeeting = (meeting: Meeting, viewer: Person) => meeting.participantIds.includes(viewer.id)

export const canSeeMeetingNote = (note: MeetingNote, viewer: Person) =>
  note.visibility !== 'private' || note.authorId === viewer.id

/** Emotional data is only ever shown for groups of at least this many people. */
export const MIN_GROUP = 5
