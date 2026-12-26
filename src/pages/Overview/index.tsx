import { useState } from 'react'
import { differenceInDays, parseISO } from 'date-fns'
import { Link } from 'react-router-dom'
import { CheckIn } from '@/components/mood/CheckIn'
import { Portrait } from '@/components/portrait/Portrait'
import { KudosCard } from '@/components/teams/KudosCard'
import { Avatar, AvatarStack, Card, CheckItem, fullName, PersonLine, SectionHead, StepsBar } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { MOODS } from '@/mocks/catalog'
import { checkedInToday } from '@/services/mood'
import { toggleStep } from '@/services/mutations'
import type { MoodKey } from '@/types'

const QUICK: MoodKey[] = ['joyful', 'calm', 'focused', 'tired', 'anxious']
export default function Overview() {
  const { t, tx, date, since, skill } = useI18n()
  const { db, me, mode, reports, byId, update, can } = useData()
  const [feeling, setFeeling] = useState<MoodKey | null>(null)
  const hour = new Date().getHours()
  const hello = hour < 12 ? t.overview.morning : hour < 18 ? t.overview.afternoon : t.overview.evening
  const talk = db.meetings.filter((m) => !m.completed && m.participantIds.includes(me.id)).sort((a, b) => a.date.localeCompare(b.date))[0]
  const guest = byId(talk?.participantIds.find((id) => id !== me.id))
  const plan = db.plans.filter((p) => p.personId === me.id && p.status === 'active' && p.steps.some((s) => !s.done)).sort((a, b) => a.due.localeCompare(b.due))[0]
  const step = plan?.steps.find((s) => !s.done)
  const kudos = [...db.recognitions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3)
  const strangers = db.people.filter((p) => p.teamId !== me.teamId && p.id !== me.id)
  const meet = strangers[new Date().getDate() % Math.max(strangers.length, 1)]
  const newest = db.people.filter((p) => p.id !== me.id).sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, 3)
  const quiet = db.plans.filter((p) => p.status === 'active' && p.visibility === 'management' && reports.some((r) => r.id === p.personId) && differenceInDays(new Date(), parseISO(p.updatedAt)) >= 21).sort((a, b) => a.updatedAt.localeCompare(b.updatedAt)).slice(0, 4)
  const team = db.people.filter((p) => p.teamId === me.teamId && p.id !== me.id)
  const shared = new Set(db.people.filter((p) => can(p, 'skills')).flatMap((p) => p.skills.map((s) => s.id))).size
  const figures: [number, string, string][] = [[db.people.length, t.overview.people, '/people'], [db.teams.length, t.overview.teams, '/teams'], [new Set(db.people.map((p) => p.location)).size, t.overview.cities, '/people'], [shared, t.overview.skills, '/skills']]
  return (
    <>
      <header className="hello"><div><p className="muted cap">{date(new Date().toISOString(), 'weekday')}</p><h1>{hello},<br />{me.first}</h1></div><Link to="/profile" aria-label={t.nav.profile}><Avatar person={me} size={148} /></Link></header>
      <div className="grid stretch">
        <Card tone="lilac" className="c7">
          <SectionHead title={checkedInToday(db.moods, me.id) ? t.overview.checkedIn : t.overview.checkInAsk} />
          {!checkedInToday(db.moods, me.id) && <div className="quick-moods">{QUICK.map((k) => <button key={k} type="button" className={`bubble tone-${MOODS[k]}`} onClick={() => setFeeling(k)}>{t.moods[k]}</button>)}</div>}
        </Card>
        <Card className="c5 stack">
          <span className="small muted">{t.overview.nextTalk}</span>
          {talk && guest ? <Link to={`/one-on-ones?id=${talk.id}`} className="stack"><h2>{tx(talk.title)}</h2><span className="person-line"><Avatar person={guest} size={56} /><span><strong>{fullName(guest)}</strong><small className="cap">{date(talk.date, 'weekday')}, {date(talk.date, 'time')}</small></span></span></Link> : <><p>{t.overview.noTalk}</p><Link className="link small" to="/one-on-ones">{t.meetings.new}</Link></>}
        </Card>
        {mode === 'management' && (
          <Card tone="yellow">
            <SectionHead title={t.overview.planAttention}><Link className="link small" to="/insights">{t.overview.openInsights}</Link></SectionHead>
            {!quiet.length && <p>{t.overview.planAttentionEmpty}</p>}
            <ul className="attention">{quiet.map((p) => { const who = byId(p.personId); return who && <li key={p.id}><Link to="/plans" className="person-line"><Avatar person={who} size={48} /><span><strong>{tx(p.title)}</strong><small>{who.first} · {fill(t.overview.quietFor, { time: since(p.updatedAt) })}</small></span></Link></li> })}</ul>
          </Card>
        )}
        <Card className="c4 stack">
          <span className="small muted">{t.overview.yourPlan}</span>
          {plan && step ? <><h2>{tx(plan.title)}</h2><StepsBar done={plan.steps.filter((s) => s.done).length} total={plan.steps.length} label={fill(t.plan.progress, { done: plan.steps.filter((s) => s.done).length, total: plan.steps.length })} /><CheckItem checked={false} onChange={() => update((d) => toggleStep(d, plan, step.id))}><span className="sr">{t.overview.markStep}: </span>{tx(step.text)}</CheckItem></> : <><p>{t.overview.noPlan}</p><Link className="link small" to="/development">{t.development.newPlan}</Link></>}
        </Card>
        {meet && <Link to={`/people/${meet.id}`} className={`meet c5 tone-${meet.look.tone}`}><div><span className="small">{t.overview.meet}</span><h2>{fullName(meet)}</h2><p>{can(meet, 'intro') ? tx(meet.headline) : tx(meet.role)}</p>{can(meet, 'skills') && <span className="small">{meet.skills.slice(0, 2).map((s) => skill(s.id)).join(' · ')}</span>}</div>{meet.photo ? <img src={meet.photo} alt="" /> : <Portrait look={meet.look} crop="bust" />}</Link>}
        <Card look="panel" className="c3 stack"><span className="small muted">{t.overview.teamToday}</span><AvatarStack people={team} size={46} max={5} /><ul className="stack">{team.slice(0, 4).map((p) => <li key={p.id} className="row small"><i className={`dot dot--${p.availability}`} /><Link to={`/people/${p.id}`} className="link">{p.first}</Link><span className="muted">{t.availability[p.availability]}</span></li>)}</ul></Card>
      </div>
      <section className="block"><SectionHead title={t.overview.kudos}><Link className="link small" to="/recognition">{t.overview.readWall}</Link></SectionHead><div className="kudos-row">{kudos.map((k) => <KudosCard key={k.id} item={k} />)}</div></section>
      <div className="grid stretch block"><Card look="flat" className="c8"><SectionHead title={t.overview.studio} /><ul className="figures">{figures.map(([n, label, to]) => <li key={label}><Link to={to}><strong>{n}</strong><span>{label}</span></Link></li>)}</ul></Card><Card className="c4"><SectionHead title={fill(t.overview.newest, { org: db.org.name })} level={3} /><ul className="stack">{newest.map((p) => <li key={p.id}><PersonLine person={p} /></li>)}</ul></Card></div>
      {feeling && <CheckIn initial={feeling} onClose={() => setFeeling(null)} />}
    </>
  )
}
