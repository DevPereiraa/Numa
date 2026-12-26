import { useMemo, useState, type ReactNode } from 'react'
import { ShieldCheck } from 'lucide-react'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip as ChartTooltip, XAxis, YAxis } from 'recharts'
import { axis, BarList, ChartTip, DataTable, grid } from '@/components/charts/ChartBits'
import { PageHeader } from '@/components/layout/PageHeader'
import { MoodBubbles } from '@/components/mood/MoodBubbles'
import { Spectrum } from '@/components/profile/ProfileSections'
import { Card, EmptyState, SectionHead, Select } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { teamInsights } from '@/services/insights'
import { MIN_GROUP } from '@/services/privacy'

export default function TeamInsights() {
  const { t, percent, skill, date } = useI18n()
  const { db, me, reports, audience } = useData()
  // Only teams whose members all report to the viewer, so nobody appears without a reason.
  const ids = useMemo(() => new Set([...reports.map((r) => r.id), me.id]), [reports, me.id])
  const teams = db.teams.filter((team) => db.people.every((p) => p.teamId !== team.id || ids.has(p.id)))
  const whole = me.access === 'people' || teams.length === db.teams.length
  const [scope, setScope] = useState('')
  const current = scope || (teams.some((x) => x.id === me.teamId) ? me.teamId : whole ? 'org' : (teams[0]?.id ?? 'mine'))
  const group = useMemo(() => current === 'org' ? db.people : current === 'mine' ? db.people.filter((p) => ids.has(p.id)) : db.people.filter((p) => p.teamId === current), [current, db.people, ids])
  const data = useMemo(() => teamInsights(db, group, audience), [db, group, audience])
  const options = [...(whole ? [{ value: 'org', label: t.insights.wholeOrg }] : []), ...(!teams.length && !whole ? [{ value: 'mine', label: t.overview.teamToday }] : []), ...teams.map((x) => ({ value: x.id, label: x.name }))]
  const tooSmall = <EmptyState title={t.insights.tooSmall} text={fill(t.insights.tooSmallText, { n: MIN_GROUP })} />

  return (
    <>
      <PageHeader title={t.insights.title} lead={t.insights.lead}><div style={{ minWidth: 220 }}><Select aria-label={t.insights.scope} value={current} onChange={setScope} options={options} /></div></PageHeader>
      <div className="grid stretch">
        <Card tone="mint" className="c5 big-figure"><h2>{t.insights.engagement}</h2><strong>{percent(data.engagement)}</strong><p>{t.insights.engagementText}</p></Card>
        <div className="c7 figure-grid">
          <Card><h2>{t.insights.participation}</h2><strong>{data.participation === null ? '–' : percent(data.participation)}</strong><p>{data.participation === null ? t.insights.tooSmall : t.insights.participationText}</p></Card>
          <Card><h2>{t.insights.development}</h2><strong>{percent(data.development)}</strong><p>{t.insights.developmentText}</p></Card>
          <Card><h2>{t.insights.recognition}</h2><strong>{data.recognition}</strong><p>{t.insights.recognitionText}</p></Card>
          <Card><h2>{t.insights.goals}</h2><strong>{data.goals.total ? percent(data.goals.done / data.goals.total) : '–'}</strong><p>{data.goals.total ? fill(t.insights.goalsText, data.goals) : t.insights.noData}</p></Card>
        </div>

        <Card className="c6"><SectionHead title={t.insights.skills} text={t.insights.skillsText} /><BarList max={group.length} items={data.skills.map((s) => ({ key: s.category, label: t.category[s.category], value: s.people }))} /></Card>
        <Card look="panel" className="c6">
          <SectionHead title={t.insights.feelings} text={t.insights.feelingsText} />
          {data.feelings ? <MoodBubbles summary={data.feelings} /> : tooSmall}
          <p className="xs muted row" style={{ marginTop: 18 }}><ShieldCheck size={15} />{t.profile.moodDisclaimer}</p>
        </Card>

        <ChartCard className="c7" title={t.insights.steps} text={t.insights.stepsText} empty={!data.planCount}
          table={<DataTable caption={t.insights.steps} head={[t.common.date, t.insights.stepsAxis]} rows={data.stepsOverTime.map((d) => [date(d.date, 'short'), d.steps])} />}>
          <AreaChart data={data.stepsOverTime} margin={{ top: 10, right: 12, bottom: 0, left: -24 }}>
            <CartesianGrid {...grid} /><XAxis dataKey="date" {...axis} minTickGap={28} tickFormatter={(d) => date(d, 'short')} /><YAxis allowDecimals={false} {...axis} />
            <ChartTooltip cursor={{ stroke: 'var(--line-strong)' }} content={<ChartTip format={(d) => date(d, 'short')} />} />
            <Area type="monotone" name={t.insights.stepsAxis} dataKey="steps" stroke="var(--chart-5)" strokeWidth={2.5} fill="var(--chart-5)" fillOpacity={0.16} />
          </AreaChart>
        </ChartCard>
        <Card className="c5"><SectionHead title={t.insights.interests} text={t.insights.interestsText} />{data.learning.length ? <BarList color="var(--chart-2)" items={data.learning.map(([id, n]) => ({ key: id, label: skill(id), value: n }))} /> : <p className="muted">{t.insights.noData}</p>}</Card>

        <Card className="c5"><SectionHead title={t.insights.collaboration} text={t.insights.collaborationText} /><div className="stack stack--lg">{data.preferences.length ? data.preferences.map((p) => <Spectrum key={p.key} name={p.key} value={p.value} />) : <p className="muted">{t.insights.noData}</p>}</div></Card>
        {data.checkIns ? (
          <ChartCard className="c7" title={t.insights.checkins} text={t.insights.checkinsText}
            table={<DataTable caption={t.insights.checkins} head={[t.common.date, t.insights.peopleAxis]} rows={data.checkIns.map((d) => [date(d.date, 'short'), d.people])} />}>
            <BarChart data={data.checkIns} margin={{ top: 10, right: 12, bottom: 0, left: -24 }}>
              <CartesianGrid {...grid} /><XAxis dataKey="date" {...axis} tickFormatter={(d) => date(d, 'short')} /><YAxis allowDecimals={false} domain={[0, data.optedIn]} {...axis} />
              <ChartTooltip cursor={{ fill: 'var(--line)' }} content={<ChartTip format={(d) => fill(t.insights.week, { date: date(d, 'short') })} />} />
              <Bar name={t.insights.peopleAxis} dataKey="people" fill="var(--chart-1)" radius={[4, 4, 0, 0]} maxBarSize={44} />
            </BarChart>
          </ChartCard>
        ) : <Card className="c7"><SectionHead title={t.insights.checkins} />{tooSmall}</Card>}
      </div>
    </>
  )
}

function ChartCard({ title, text, className, table, empty, children }: { title: string; text: string; className: string; table: ReactNode; empty?: boolean; children: ReactNode }) {
  const { t } = useI18n()
  const [asTable, setAsTable] = useState(false)
  return (
    <Card className={className}>
      <SectionHead title={title} text={text}>{!empty && <button type="button" className="tag" aria-pressed={asTable} onClick={() => setAsTable(!asTable)}>{t.insights.table}</button>}</SectionHead>
      {empty ? <p className="muted">{t.insights.noData}</p> : asTable ? table : <div style={{ height: 260 }}><ResponsiveContainer>{children as never}</ResponsiveContainer></div>}
    </Card>
  )
}
