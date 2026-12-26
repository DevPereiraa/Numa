import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Portrait } from '@/components/portrait/Portrait'
import { useI18n } from '@/hooks/useI18n'
import { portraitFile } from '@/utils/photos'
import type { Person } from '@/types'

export const fullName = (p: Person) => `${p.first} ${p.last}`

export function Avatar({ person, size = 44, label }: { person: Person; size?: number; label?: boolean }) {
  const photo = person.photo ?? portraitFile(person.id)
  return (
    <span className={`avatar tone-${person.look.tone}`} style={{ '--size': `${size}px` } as CSSProperties} title={label ? fullName(person) : undefined}>
      {photo ? <img src={photo} alt={label ? fullName(person) : ''} /> : <Portrait look={person.look} title={label ? fullName(person) : undefined} />}
    </span>
  )
}

export function AvatarStack({ people, size = 36, max = 5 }: { people: Person[]; size?: number; max?: number }) {
  const { t } = useI18n()
  const rest = people.length - max
  return (
    <span className="avatars" style={{ '--size': `${size}px` } as CSSProperties}>
      {people.slice(0, max).map((p) => <Avatar key={p.id} person={p} size={size} label />)}
      {rest > 0 && <span className="avatars__more">{t.common.more.replace('{n}', String(rest))}</span>}
    </span>
  )
}

export function PersonLine({ person, detail, size = 44, link = true, onClick }: { person: Person; detail?: ReactNode; size?: number; link?: boolean; onClick?: () => void }) {
  const { tx } = useI18n()
  const body = (
    <>
      <Avatar person={person} size={size} />
      <span className="grow"><strong>{fullName(person)}</strong><small>{detail ?? tx(person.role)}</small></span>
    </>
  )
  if (onClick) return <button type="button" className="person-line" onClick={onClick}>{body}</button>
  return link ? <Link to={`/people/${person.id}`} className="person-line">{body}</Link> : <span className="person-line">{body}</span>
}
