import type { SpectrumKey, Person, SkillKind, Tone } from '@/types'
import { SPECTRA, STYLE_KEYS } from '@/components/modals/ProfileModals'
import { Tag } from '@/components/ui'
import { useI18n } from '@/hooks/useI18n'

export function SkillGroups({ person }: { person: Person }) {
  const { t, skill } = useI18n()
  const groups: [SkillKind, string][] = [['technical', t.profile.technical], ['soft', t.profile.soft], ['expertise', t.profile.expertise]]
  return (
    <div className="skill-groups">
      {groups.map(([kind, title]) => {
        const items = person.skills.filter((s) => s.kind === kind)
        if (!items.length) return null
        return (
          <div key={kind}>
            <h3>{title}</h3>
            <ul>{items.map((s) => <li key={s.id}><span>{skill(s.id)}</span><span className="level"><span className="level__dots" aria-hidden>{[1, 2, 3, 4].map((n) => <i key={n} className={n <= s.level ? 'on' : ''} />)}</span>{t.level[`l${s.level}`]}</span></li>)}</ul>
          </div>
        )
      })}
      {person.learning.length > 0 && <div><h3>{t.profile.toDevelop}</h3><div className="row row--wrap">{person.learning.map((s) => <Tag key={s.id} outline={s.state === 'want'} tone={s.state === 'developing' ? 'mint' : undefined}>{skill(s.id)}</Tag>)}</div></div>}
    </div>
  )
}

export function Spectrum({ name, value }: { name: SpectrumKey; value: number }) {
  const { t } = useI18n()
  const [left, right] = t.spectrum[name]
  return (
    <div className="spectrum">
      <div className="spectrum__poles"><span className={value <= 45 ? 'near' : ''}>{left}</span><span className={value >= 55 ? 'near' : ''}>{right}</span></div>
      <div className="spectrum__track" role="img" aria-label={`${t.spectrumName[name]}: ${left} ${100 - value}%, ${right} ${value}%`}><i style={{ left: `clamp(14px, ${value}%, calc(100% - 14px))` }} /></div>
    </div>
  )
}

export function PreferencesPanel({ person }: { person: Person }) {
  const { t } = useI18n()
  const p = person.preferences
  if (!p) return <p className="muted">{t.profile.preferencesEmpty}</p>
  return (
    <div className="stack stack--lg">
      {SPECTRA.map((k) => <Spectrum key={k} name={k} value={p[k]} />)}
      <dl className="pair"><div><dt>{t.profile.hours}</dt><dd>{t.hours[p.hours]}</dd></div><div><dt>{t.profile.style}</dt><dd>{t.collabStyle[p.style]}</dd></div></dl>
    </div>
  )
}

const TONES: Tone[] = ['yellow', 'sky', 'pink', 'peach', 'mint']
export function WorkStyleCards({ person }: { person: Person }) {
  const { t, tx } = useI18n()
  const answered = STYLE_KEYS.filter((k) => person.workStyle[k])
  if (!answered.length) return <p className="muted">{t.profile.workStyleEmpty}</p>
  return <ul className="style-cards" data-count={answered.length}>{answered.map((k) => <li key={k} className={`tone-${TONES[STYLE_KEYS.indexOf(k)]}`}><span className="small">{t.workStyle[k]}</span><p>{tx(person.workStyle[k])}</p></li>)}</ul>
}
