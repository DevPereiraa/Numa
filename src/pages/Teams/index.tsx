import { useState } from 'react'
import { X } from 'lucide-react'
import { useSearchParams } from 'react-router-dom'
import { QuickAdd } from '@/components/forms/ItemList'
import { PageHeader } from '@/components/layout/PageHeader'
import { Avatar, Card, CheckItem, fullName, IconButton, PersonLine, SectionHead, StepsBar, Tag } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { CATEGORY_TONE } from '@/mocks/catalog'
import { composition } from '@/services/insights'
import type { TeamGoal } from '@/types'
import { uid } from '@/utils/id'
import { countBy, without } from '@/utils/list'

export default function Teams() {
  const { t, tx, skill, interest } = useI18n()
  const { db, me, mode, can, byId, update } = useData()
  const [params, setParams] = useSearchParams()
  const team = db.teams.find((x) => x.id === (params.get('team') ?? me.teamId)) ?? db.teams[0]
  const [hover, setHover] = useState<string | null>(null)
  const members = db.people.filter((p) => p.teamId === team.id)
  const open = members.filter((p) => can(p, 'skills'))
  const { byCategory, total, top } = composition(open)
  const interests = countBy(members.filter((p) => can(p, 'intro')).flatMap((p) => p.interests), (i) => i).filter(([, n]) => n > 1)
  const learning = countBy(open.flatMap((p) => p.learning), (s) => s.id).slice(0, 6)
  const expertise = [...new Set(open.flatMap((p) => p.skills.filter((s) => s.kind === 'expertise').map((s) => s.id)))]
  const lead = byId(team.leadId)
  const canEdit = mode === 'management'
  const setGoals = (goals: TeamGoal[]) => update((d) => ({ ...d, teams: d.teams.map((x) => (x.id === team.id ? { ...x, goals } : x)) }))
  const done = team.goals.filter((g) => g.done).length
  return (
    <>
      <PageHeader title={t.teams.title} lead={t.teams.lead} />
      <div className="team-map" role="group" aria-label={t.teams.mapLabel}>
        {db.teams.map((x) => {
          const people = db.people.filter((p) => p.teamId === x.id)
          return (
            <button key={x.id} type="button" className={`team-orb tone-${x.tone}`} aria-pressed={x.id === team.id} onClick={() => setParams({ team: x.id }, { replace: true })}>
              <span className="team-orb__name">{x.name}</span><span className="xs">{fill(t.common.people, { n: people.length })}</span>
              {people.map((p, i) => <span key={p.id} className="team-orb__face" style={{ '--a': `${i * (360 / people.length) - 90}deg` } as React.CSSProperties}><Avatar person={p} size={44} /></span>)}
            </button>
          )
        })}
      </div>
      <div className="grid stretch" key={team.id}>
        <Card tone={team.tone} className="c5 stack stack--lg">
          <h2 style={{ fontSize: '3rem', letterSpacing: '-.05em' }}>{team.name}</h2>
          <p style={{ fontSize: '1.35rem', lineHeight: 1.25 }}>{tx(team.purpose)}</p>
          {lead && <PersonLine person={lead} detail={fill(t.teams.lead1, { name: lead.first })} />}
        </Card>
        <Card className="c7"><SectionHead title={t.teams.members} /><ul className="member-list">{members.map((p) => <li key={p.id}><PersonLine person={p} size={50} /></li>)}</ul></Card>
        <Card>
          <SectionHead title={t.teams.composition} text={t.teams.compositionText} />
          {total === 0 ? <p className="muted">{t.insights.noData}</p> : (
            <div className="composition" onMouseLeave={() => setHover(null)}>
              {byCategory.map(([c, n]) => <div key={c} className={`tone-${CATEGORY_TONE[c]}`} style={{ flexGrow: n }} onMouseEnter={() => setHover(c)} data-dim={hover !== null && hover !== c}><strong>{t.category[c]}</strong><span className="xs">{fill(t.teams.skillsCount, { n })}</span></div>)}
            </div>
          )}
          <div className="grid" style={{ marginTop: 26 }}>
            <div className="c4 stack"><h3>{t.teams.predominant}</h3><div className="row row--wrap">{top.slice(0, 6).map(([id, n]) => <Tag key={id}>{skill(id)}{n > 1 && <span className="muted">{n}</span>}</Tag>)}</div></div>
            <div className="c4 stack"><h3>{t.teams.expertise}</h3><div className="row row--wrap">{expertise.map((id) => <Tag key={id} outline>{skill(id)}</Tag>)}</div></div>
            <div className="c4 stack"><h3>{t.teams.learning}</h3><div className="row row--wrap">{learning.map(([id]) => <Tag key={id} tone="mint">{skill(id)}</Tag>)}</div></div>
          </div>
        </Card>
        <Card className="c7">
          <SectionHead title={t.teams.goals} text={fill(t.teams.of, { done, total: team.goals.length })} />
          <StepsBar done={done} total={team.goals.length} label={fill(t.teams.of, { done, total: team.goals.length })} />
          <div style={{ margin: '12px 0' }}>{team.goals.map((g) => <div key={g.id} className="row"><div className="grow"><CheckItem checked={g.done} disabled={!canEdit} onChange={() => setGoals(team.goals.map((x) => (x.id === g.id ? { ...x, done: !x.done } : x)))}>{tx(g.text)}</CheckItem></div>{canEdit && <IconButton small look="plain" tip="none" label={`${t.common.remove}: ${tx(g.text)}`} onClick={() => setGoals(without(team.goals, g.id))}><X size={15} /></IconButton>}</div>)}</div>
          {canEdit && <QuickAdd placeholder={t.teams.addGoal} onAdd={(text) => setGoals([...team.goals, { id: uid('tg'), text, done: false }])} />}
        </Card>
        <Card look="panel" className="c5">
          <SectionHead title={t.teams.interests} />
          {!interests.length && <p className="muted">{t.teams.interestsEmpty}</p>}
          <ul className="stack">{interests.map(([id]) => <li key={id} className="row row--between"><span>{interest(id)}</span><span className="avatars" style={{ '--size': '34px', '--ring': 'var(--panel)' } as React.CSSProperties}>{members.filter((p) => can(p, 'intro') && p.interests.includes(id)).map((p) => <span key={p.id} title={fullName(p)}><Avatar person={p} size={34} label /></span>)}</span></li>)}</ul>
        </Card>
      </div>
    </>
  )
}
