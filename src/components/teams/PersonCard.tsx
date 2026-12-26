import { Link } from 'react-router-dom'
import { Portrait } from '@/components/portrait/Portrait'
import { fullName } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useI18n } from '@/hooks/useI18n'
import { DEPARTMENTS } from '@/mocks/catalog'
import type { Person } from '@/types'
import { portraitFile } from '@/utils/photos'

export function PersonCard({ person }: { person: Person }) {
  const { t, tx, skill, value, city } = useI18n()
  const { can, me } = useData()
  const photo = person.photo ?? portraitFile(person.id)
  return (
    <li className="person-card">
      <div className={`person-card__art tone-${person.look.tone}`}>
        {photo ? <img src={photo} alt="" /> : <Portrait look={person.look} crop="bust" />}
        <span className="badge"><i className={`dot dot--${person.availability}`} />{t.availability[person.availability]}</span>
      </div>
      <h2><Link to={person.id === me.id ? '/profile' : `/people/${person.id}`}>{fullName(person)}</Link></h2>
      <p className="small muted">{tx(person.role)}<br />{tx(DEPARTMENTS[person.departmentId].name)} · {city(person.location)}</p>
      <p className="person-card__line">{can(person, 'intro') ? tx(person.headline) : t.directory.introPrivate}</p>
      {can(person, 'skills') && <p className="row row--wrap" style={{ gap: 5 }}>{[...person.skills].sort((a, b) => b.level - a.level).slice(0, 3).map((s) => <span key={s.id} className="tag">{skill(s.id)}</span>)}</p>}
      {can(person, 'values') && <p className="xs muted">{person.values.slice(0, 3).map(value).join(' · ')}</p>}
    </li>
  )
}
