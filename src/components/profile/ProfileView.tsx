import { useState, type ReactNode } from 'react'
import { EyeOff, Pencil, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import { BringNeedModal, EditProfileModal, InterestsModal, JourneyModal, PreferencesModal, SkillsModal, ValuesModal, WorkStyleModal } from '@/components/modals/ProfileModals'
import { NoteModal } from '@/components/modals/NoteModal'
import { IconButton, SectionHead, SectionVisibility, Tag, VISIBILITY_ICON } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { completeness, type CompletenessKey } from '@/services/completeness'
import { allows } from '@/services/privacy'
import type { Audience, JourneyEvent, Note, Person, SectionKey } from '@/types'
import { SegmentRing } from '@/components/ui'
import { Journey } from './Journey'
import { ProfileHero } from './ProfileHero'
import { PreferencesPanel, SkillGroups, WorkStyleCards } from './ProfileSections'

export type ProfileEditor = 'profile' | 'values' | 'skills' | 'preferences' | 'workStyle' | 'bring' | 'need' | 'moment' | 'interests' | 'note'

/** The profile, as seen by one audience. `own` turns on editing and visibility controls. */
export function ProfileView({ person, audience, own }: { person: Person; audience: Audience; own: boolean }) {
  const { t, tx, interest, list, date } = useI18n()
  const { db } = useData()
  const [editor, setEditor] = useState<ProfileEditor | null>(null)
  const [moment, setMoment] = useState<JourneyEvent>()
  const [note, setNote] = useState<Note>()
  const see = (s: SectionKey) => allows(person.visibility[s], audience)
  const close = () => { setEditor(null); setMoment(undefined); setNote(undefined) }

  const controls = (section: SectionKey, target: ProfileEditor, extra?: ReactNode) => own && (
    <>
      {extra}
      <SectionVisibility section={section} />
      <IconButton small label={t.common.edit} tip="none" onClick={() => setEditor(target)}><Pencil size={15} /></IconButton>
    </>
  )
  const notes = db.notes.filter((n) => n.personId === person.id && n.kind === 'note' && allows(n.visibility, audience))
  const goals = db.goals.filter((g) => g.personId === person.id)
  const hidden = (Object.keys(person.visibility) as SectionKey[]).filter((s) => !see(s) && (s !== 'voice' || person.voice))

  return (
    <article className="profile">
      <ProfileHero person={person} own={own} see={see} seesNote={(v) => allows(v, audience)} edit={setEditor} />

      <div className="grid stretch">
        {see('intro') && (
          <section className={`intro ${own ? 'c7' : ''}`}>
            <SectionHead title={own ? t.profile.introductionOwn : fill(t.profile.introduction, { name: person.first })}>{controls('intro', 'profile')}</SectionHead>
            <p className="intro__text">{tx(person.intro) || t.profile.introEmpty}</p>
            {(person.interests.length > 0 || own) && (
              <div className="intro__interests"><span className="small muted">{t.profile.interests}</span>{person.interests.map((i) => <Tag key={i} outline>{interest(i)}</Tag>)}{own && <button type="button" className="tag" onClick={() => setEditor('interests')}><Plus size={14} />{t.common.edit}</button>}</div>
            )}
          </section>
        )}
        {own && <Completeness person={person} open={setEditor} />}

        {see('skills') && (
          <section className="card c7"><SectionHead title={t.profile.skills} text={t.profile.selfDeclared}>{controls('skills', 'skills')}</SectionHead><SkillGroups person={person} /></section>
        )}
        {see('preferences') && (person.preferences || own) && (
          <section className="card card--panel c5"><SectionHead title={t.profile.preferences}>{controls('preferences', 'preferences')}</SectionHead><PreferencesPanel person={person} /></section>
        )}

        {see('workStyle') && (Object.keys(person.workStyle).length > 0 || own) && (
          <section className="work-style"><SectionHead title={t.profile.workStyle}>{controls('workStyle', 'workStyle')}</SectionHead><WorkStyleCards person={person} /></section>
        )}

        {see('bringNeed') && (['bring', 'need'] as const).map((side) => (
          <section key={side} className={`card card--tone c6 ${side === 'bring' ? 'tone-mint' : 'tone-lilac'}`}>
            <SectionHead title={t.profile[side]}>{controls('bringNeed', side)}</SectionHead>
            {!person[side].length && <p className="muted">{side === 'bring' ? t.profile.bringEmpty : t.profile.needEmpty}</p>}
            <ul className="exchange">{person[side].map((i) => <li key={i.id}><span className="xs">{(side === 'bring' ? t.bringKind : t.needKind)[i.kind as never]}</span>{tx(i.text)}</li>)}</ul>
          </section>
        ))}

        {see('goals') && (goals.length > 0 || own) && (
          <section className="card c5">
            <SectionHead title={t.profile.goalsSection}>{own && <><SectionVisibility section="goals" /><Link to="/development" className="icon-btn icon-btn--sm" aria-label={t.nav.development}><Pencil size={15} /></Link></>}</SectionHead>
            {!goals.length && <p className="muted">{t.profile.goalsEmpty}</p>}
            <ul className="goal-list">{goals.map((g) => <li key={g.id} data-done={g.done}><span className="xs muted">{t.development[g.horizon]}{g.done && ` · ${t.common.done}`}</span>{tx(g.title)}</li>)}</ul>
          </section>
        )}
        {(own || notes.length > 0) && (
          <section className="notes-wall c7">
            <SectionHead title={t.profile.notes}>{own && <IconButton small label={t.common.add} tip="none" onClick={() => setEditor('note')}><Plus size={17} /></IconButton>}</SectionHead>
            {!notes.length && <p className="muted">{t.profile.notesEmpty}</p>}
            <ul className="stickies">
              {notes.map((n) => {
                const Icon = VISIBILITY_ICON[n.visibility]
                const body = <>{tx(n.text)}<span className="sticky__meta">{own && <Icon size={12} aria-label={t.privacy[n.visibility]} />}{date(n.date, 'short')}</span></>
                return <li key={n.id}>{own ? <button type="button" className={`sticky tone-${n.tone}`} onClick={() => setNote(n)}>{body}</button> : <div className={`sticky tone-${n.tone}`}>{body}</div>}</li>
              })}
            </ul>
          </section>
        )}

        {see('journey') && (
          <section className="journey-wrap">
            <SectionHead title={t.profile.journey}>{own && <><SectionVisibility section="journey" /><IconButton small label={t.profile.addMoment} tip="none" onClick={() => setEditor('moment')}><Plus size={17} /></IconButton></>}</SectionHead>
            <Journey events={person.journey} onEdit={own ? setMoment : undefined} />
          </section>
        )}
        {!own && hidden.length > 0 && (
          <p className="kept small muted"><EyeOff size={16} /><span><strong>{fill(t.privacy.keptPrivate, { name: person.first })}</strong><br />{fill(t.privacy.keptPrivateText, { list: list(hidden.map((s) => t.sections[s].toLowerCase())) })}</span></p>
        )}
      </div>

      {editor === 'profile' && <EditProfileModal onClose={close} />}
      {editor === 'values' && <ValuesModal onClose={close} />}
      {editor === 'skills' && <SkillsModal onClose={close} />}
      {editor === 'preferences' && <PreferencesModal onClose={close} />}
      {editor === 'workStyle' && <WorkStyleModal onClose={close} />}
      {editor === 'interests' && <InterestsModal onClose={close} />}
      {(editor === 'bring' || editor === 'need') && <BringNeedModal side={editor} onClose={close} />}
      {(editor === 'moment' || moment) && <JourneyModal event={moment} onClose={close} />}
      {(editor === 'note' || note) && <NoteModal note={note} onClose={close} />}
    </article>
  )
}

const TARGET: Partial<Record<CompletenessKey, ProfileEditor>> = { photo: 'profile', intro: 'profile', values: 'values', skills: 'skills', preferences: 'preferences', workStyle: 'workStyle', bringNeed: 'need', journey: 'moment' }

function Completeness({ person, open }: { person: Person; open: (e: ProfileEditor) => void }) {
  const { t, percent } = useI18n()
  const { db } = useData()
  const { items, share } = completeness(person, db.goals)
  const missing = items.filter((i) => !i.done)
  return (
    <section className="card card--panel c5 completeness">
      <SegmentRing segments={items.map((i) => i.done)}><strong>{percent(share)}</strong></SegmentRing>
      <div className="grow stack">
        <h2>{t.profile.completeness}</h2>
        <p className="small muted">{missing.length ? t.profile.completenessText : t.profile.complete}</p>
        <div className="row row--wrap">
          {missing.map(({ key }) => {
            const label = key === 'photo' ? t.profile.photo : t.sections[key]
            const target = TARGET[key]
            return target
              ? <button key={key} type="button" className="tag tag--outline" onClick={() => open(target)}><Plus size={14} />{label}</button>
              : <Link key={key} className="tag tag--outline" to={key === 'voice' ? '/voice' : '/development'}><Plus size={14} />{label}</Link>
          })}
        </div>
      </div>
    </section>
  )
}
