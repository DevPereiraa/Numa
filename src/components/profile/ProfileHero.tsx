import { useMemo, useState, type CSSProperties } from 'react'
import { ArrowUp, CalendarPlus, HeartHandshake, MapPin, Pencil, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AudioPlayer } from '@/components/audio/AudioPlayer'
import { BubbleField, MoodBubbles } from '@/components/mood/MoodBubbles'
import { Portrait } from '@/components/portrait/Portrait'
import { Avatar, Button, fullName, IconButton, SectionVisibility, VisibilityPicker } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { CATEGORY_TONE, DEPARTMENTS, SKILLS } from '@/mocks/catalog'
import { entriesOf, moodSummary } from '@/services/mood'
import type { Person, SectionKey, Visibility } from '@/types'
import { uid } from '@/utils/id'
import { portraitFile } from '@/utils/photos'
import type { ProfileEditor } from './ProfileView'

interface Props { person: Person; own: boolean; see: (s: SectionKey) => boolean; seesNote: (v: Visibility) => boolean; edit: (e: ProfileEditor) => void }

export function ProfileHero({ person, own, see, seesNote, edit }: Props) {
  const { t, tx, city, since, skill } = useI18n()
  const { db } = useData()
  const photo = person.photo ?? portraitFile(person.id)
  const longest = Math.max(person.first.length, person.last.length, 5)
  const stickies = db.notes.filter((n) => n.personId === person.id && n.kind === 'note' && seesNote(n.visibility) && tx(n.text).length <= 80).slice(0, 3)
  const summary = useMemo(() => moodSummary(entriesOf(db.moods, person.id).slice(0, 10)), [db.moods, person.id])
  const known = useMemo(
    () => [...person.skills].sort((a, b) => b.level - a.level).slice(0, 6).map((s) => ({ key: s.id, label: skill(s.id), size: s.level * 22, tone: CATEGORY_TONE[SKILLS[s.id]?.category] ?? ('peach' as const) })),
    [person.skills, skill],
  )
  const showMood = see('mood') && summary.length > 0

  return (
    <div className="hero" style={{ '--len': longest } as CSSProperties}>
      <h1 className="hero__name"><span>{person.first}</span> <span>{person.last}</span></h1>
      <div className="hero__figure">{photo ? <img src={photo} alt={fullName(person)} className={person.photo ? 'hero__photo' : 'hero__cutout'} /> : <Portrait look={person.look} crop="full" title={fullName(person)} />}</div>
      <span className="hero__role">{tx(person.role)}</span>
      {stickies.length > 0 && <ul className="hero__stickies">{stickies.map((n) => <li key={n.id} className={`sticky tone-${n.tone}`}>{tx(n.text)}</li>)}</ul>}

      <div className="hero__left">
        <div className="hero__id">
          <span className="badge"><i className={`dot dot--${person.availability}`} />{t.availability[person.availability]}</span>
          <p className="hero__headline">{tx(person.headline)}</p>
          <p className="small muted"><MapPin size={14} style={{ verticalAlign: -2 }} /> {city(person.location)} · {tx(DEPARTMENTS[person.departmentId].name)}<br />{fill(t.profile.since, { org: db.org.name, time: since(person.joined) })}</p>
          <div className="row row--wrap">
            {own && <Button small icon={<Pencil size={15} />} onClick={() => edit('profile')}>{t.profile.editProfile}</Button>}
            {!own && <OtherActions person={person} />}
          </div>
        </div>
        <CloseCircle person={person} />
        {own && <Composer />}
      </div>

      <div className="hero__center">
        {showMood ? (
          <>
            <MoodBubbles summary={summary} />
            <div className="hero__caption"><span className="xs muted">{t.profile.moodDisclaimer}</span>{own && <span className="row"><SectionVisibility section="mood" align="start" /><Link className="btn btn--soft btn--sm" to="/mood">{t.profile.checkIn}</Link></span>}</div>
          </>
        ) : own ? (
          <div className="hero__caption"><span className="small muted">{t.profile.moodEmpty}</span><Link className="btn btn--primary btn--sm" to="/mood">{t.profile.checkIn}</Link></div>
        ) : see('skills') && known.length > 0 ? (
          <><BubbleField items={known} label={fill(t.profile.goodAt, { name: person.first })} /><p className="hero__caption xs muted">{fill(t.profile.goodAt, { name: person.first })}</p></>
        ) : null}
      </div>

      <div className="hero__right card card--panel">
        {see('voice') && (own || person.voice) && <Pitch person={person} own={own} />}
        {see('values') && <ValuesBars person={person} own={own} edit={() => edit('values')} />}
      </div>
    </div>
  )
}

function OtherActions({ person }: { person: Person }) {
  const { t } = useI18n()
  return (
    <>
      <Link className="btn btn--primary btn--sm" to={`/recognition?to=${person.id}`}><HeartHandshake size={16} />{t.profile.recognise}</Link>
      <Link className="btn btn--soft btn--sm" to={`/one-on-ones?with=${person.id}`}><CalendarPlus size={16} />{t.profile.askOneOnOne}</Link>
    </>
  )
}

function CloseCircle({ person }: { person: Person }) {
  const { t } = useI18n()
  const { db } = useData()
  const team = db.people.filter((p) => p.teamId === person.teamId && p.id !== person.id).slice(0, 5)
  if (!team.length) return null
  const sizes = [64, 78, 58, 70, 54]
  return (
    <div>
      <p className="small muted">{t.profile.worksWith}</p>
      <div className="circle">{team.map((p, i) => <Link key={p.id} to={`/people/${p.id}`} aria-label={fullName(p)}><Avatar person={p} size={sizes[i]} label /></Link>)}</div>
    </div>
  )
}

function Composer() {
  const { t } = useI18n()
  const { me, update } = useData()
  const toast = useToast()
  const [text, setText] = useState('')
  const [visibility, setVisibility] = useState<Visibility>('private')
  const save = () => {
    if (!text.trim()) return
    update((db) => ({ ...db, notes: [{ id: uid('nt'), personId: me.id, kind: 'note', date: new Date().toISOString(), text: text.trim(), tone: 'yellow', visibility }, ...db.notes] }))
    setText('')
    toast(t.profile.noteSaved)
  }
  return (
    <form className="composer card card--panel" onSubmit={(e) => { e.preventDefault(); save() }}>
      <label htmlFor="composer" className="small muted row"><Pencil size={16} />{t.profile.composerTitle}</label>
      <div className="composer__box">
        <textarea id="composer" value={text} maxLength={120} rows={3} placeholder={t.profile.composerPlaceholder} onChange={(e) => setText(e.target.value)} />
        <div className="row row--between">
          <VisibilityPicker align="start" value={visibility} onChange={setVisibility} />
          <IconButton type="submit" look="solid" tip="none" label={t.common.save} disabled={!text.trim()}><ArrowUp size={18} /></IconButton>
        </div>
      </div>
    </form>
  )
}

function Pitch({ person, own }: { person: Person; own: boolean }) {
  const { t, tx } = useI18n()
  const [reading, setReading] = useState(false)
  const voice = person.voice
  return (
    <section className="pitch">
      <header className="row row--between">
        <h2>{own ? t.profile.pitch : fill(t.profile.pitchOther, { name: person.first })}</h2>
        {own && <span className="row" style={{ gap: 6 }}><SectionVisibility section="voice" /><Link to="/voice" className="icon-btn icon-btn--sm" aria-label={t.nav.voice}><Plus size={17} /></Link></span>}
      </header>
      {voice ? <AudioPlayer person={person} height={44} /> : <p className="small muted">{t.profile.pitchEmpty}</p>}
      {voice && tx(voice.transcript) && (
        <>
          <button type="button" className="link small" aria-expanded={reading} onClick={() => setReading(!reading)}>{reading ? t.profile.hideText : t.profile.readInstead}</button>
          {reading && <p className="small">{tx(voice.transcript)}</p>}
        </>
      )}
    </section>
  )
}

function ValuesBars({ person, own, edit }: { person: Person; own: boolean; edit: () => void }) {
  const { t, value } = useI18n()
  const [first, second, third, ...rest] = person.values
  const bars = [first, second, third].filter(Boolean)
  return (
    <section className="values">
      <header className="row row--between">
        <h2>{t.profile.coreValues}</h2>
        {own && <span className="row" style={{ gap: 6 }}><SectionVisibility section="values" /><IconButton small label={t.common.edit} tip="none" onClick={edit}><Pencil size={15} /></IconButton></span>}
      </header>
      {!bars.length && <p className="small muted">{t.profile.valuesEmpty}</p>}
      <ol className="values__bars">{bars.map((v, i) => <li key={v}><i data-i={i} />{value(v)}</li>)}</ol>
      {rest.length > 0 && <div className="row row--wrap" style={{ gap: 6 }}>{rest.map((v) => <span key={v} className="tag">{value(v)}</span>)}</div>}
    </section>
  )
}
