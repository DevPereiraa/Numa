import { useMemo, useState, type CSSProperties } from 'react'
import { LineChart as ChartIcon, Lock, Plus, Table2, Trash2 } from 'lucide-react'
import { format, parseISO, subDays } from 'date-fns'
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip as ChartTooltip, XAxis, YAxis } from 'recharts'
import { axis, BarList, ChartTip, DataTable, grid } from '@/components/charts/ChartBits'
import { PageHeader } from '@/components/layout/PageHeader'
import { CheckIn } from '@/components/mood/CheckIn'
import { MoodBubbles } from '@/components/mood/MoodBubbles'
import { Badge, Button, Card, ConfirmModal, EmptyState, IconButton, SectionHead, SectionVisibility, Switch, Tabs } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { MOODS } from '@/mocks/catalog'
import { checkedInToday, entriesOf, moodSummary, withinDays } from '@/services/mood'
import { MIN_GROUP } from '@/services/privacy'
import type { MoodEntry } from '@/types'
import { countBy, without } from '@/utils/list'

export default function MyMood() {
  const { t, tx, date } = useI18n()
  const { db, me, update, settings, updateSettings } = useData()
  const toast = useToast()
  const [open, setOpen] = useState(false)
  const [range, setRange] = useState<'7' | '30'>('30')
  const [table, setTable] = useState(false)
  const [removing, setRemoving] = useState<MoodEntry | null>(null)

  const entries = useMemo(() => entriesOf(db.moods, me.id), [db.moods, me.id])
  const today = checkedInToday(db.moods, me.id)
  const inRange = entries.filter((e) => withinDays(e.date, Number(range))).reverse()
  const week = entries.filter((e) => withinDays(e.date, 7))
  const trend = inRange.map((e) => ({ date: e.date, energy: e.energy, motivation: e.motivation }))
  const influences = countBy(entries.filter((e) => withinDays(e.date, 30)).flatMap((e) => e.influences), (i) => i)
  const days = Array.from({ length: 7 }, (_, i) => subDays(new Date(), 6 - i))
  const notes = entries.filter((e) => e.note)

  return (
    <>
      <PageHeader title={t.mood.title} lead={t.mood.lead}>
        {today && <Badge kind="good">{t.mood.doneToday}</Badge>}
        <Button variant="primary" icon={<Plus size={18} />} onClick={() => setOpen(true)}>{today ? t.mood.again : t.mood.start}</Button>
      </PageHeader>

      {!entries.length ? (
        <EmptyState title={t.mood.empty} text={t.mood.emptyText}><Button variant="primary" onClick={() => setOpen(true)}>{t.mood.start}</Button></EmptyState>
      ) : (
        <div className="grid stretch">
          <Card look="flat" className="c7 week">
            <SectionHead title={t.mood.weekly} />
            {week.length ? <MoodBubbles summary={moodSummary(week)} /> : <p className="muted">{t.mood.weeklyEmpty}</p>}
            <ol className="week__days">
              {days.map((d) => {
                const entry = week.find((e) => format(parseISO(e.date), 'yyyy-MM-dd') === format(d, 'yyyy-MM-dd'))
                const main = entry && [...entry.feelings].sort((a, b) => b.intensity - a.intensity)[0]
                return <li key={d.toISOString()}><span className={`week__dot ${main ? `tone-${MOODS[main.key]}` : ''}`} data-on={Boolean(main)} /><span className="xs">{date(d.toISOString(), 'dow')}</span><span className="xs muted">{main ? t.moods[main.key] : '·'}</span></li>
              })}
            </ol>
          </Card>
          <Card look="panel" className="c5 stack" style={{ alignSelf: 'start' }}>
            <h2 className="row" style={{ fontSize: '1.4rem' }}><Lock size={19} />{t.mood.privacyTitle}</h2>
            <p className="muted">{t.mood.privacyText}</p>
            <Switch checked={settings.includeInAggregates} onChange={(v) => updateSettings({ includeInAggregates: v })} label={t.mood.aggregate} text={fill(t.mood.aggregateText, { n: MIN_GROUP })} />
            <div className="row row--between"><span>{t.profile.moodTitle}</span><SectionVisibility section="mood" /></div>
          </Card>

          <Card>
            <SectionHead title={t.mood.timeline} text={t.mood.timelineText}>
              <Tabs label={t.mood.timeline} value={range} onChange={setRange} items={[{ value: '7', label: t.mood.range7 }, { value: '30', label: t.mood.range30 }]} />
            </SectionHead>
            {!inRange.length && <p className="muted">{t.mood.weeklyEmpty}</p>}
            <ol className="timeline" tabIndex={0} aria-label={t.mood.timeline}>
              {inRange.map((e) => (
                <li key={e.id}>
                  <div className="timeline__stack">
                    {e.feelings.map((f) => <span key={f.key} className={`bubble tone-${MOODS[f.key]}`} title={`${t.moods[f.key]} ${f.intensity}%`} style={{ '--d': `${24 + f.intensity * 0.42}px`, width: 24 + f.intensity * 0.42, height: 24 + f.intensity * 0.42 } as CSSProperties}><span className="sr">{t.moods[f.key]} {f.intensity}%</span></span>)}
                  </div>
                  <span className="xs muted">{date(e.date, 'short')}</span>
                  <IconButton small look="plain" tip="none" label={`${t.mood.deleteEntry}: ${date(e.date, 'short')}`} onClick={() => setRemoving(e)}><Trash2 size={14} /></IconButton>
                </li>
              ))}
            </ol>
            <div className="legend">{(Object.keys(MOODS) as (keyof typeof MOODS)[]).filter((k) => inRange.some((e) => e.feelings.some((f) => f.key === k))).map((k) => <span key={k}><i className={`dot tone-${MOODS[k]}`} />{t.moods[k]}</span>)}</div>
          </Card>

          <Card className="c7">
            <SectionHead title={t.mood.trends} text={t.mood.scale}><IconButton small tip="none" label={table ? t.mood.chartView : t.mood.tableView} onClick={() => setTable(!table)}>{table ? <ChartIcon size={16} /> : <Table2 size={16} />}</IconButton></SectionHead>
            {table ? <DataTable caption={t.mood.trends} head={[t.common.date, t.mood.energy, t.mood.motivation]} rows={[...trend].reverse().map((d) => [date(d.date, 'short'), d.energy, d.motivation])} /> : (
              <>
                <div className="legend"><span><i className="dot" style={{ background: 'var(--chart-1)' }} />{t.mood.energy}</span><span><i className="dot" style={{ background: 'var(--chart-5)' }} />{t.mood.motivation}</span></div>
                <div style={{ height: 250, marginLeft: -26 }}>
                  <ResponsiveContainer>
                    <LineChart data={trend} margin={{ top: 14, right: 12, bottom: 0, left: 0 }}>
                      <CartesianGrid {...grid} />
                      <XAxis dataKey="date" {...axis} minTickGap={32} tickFormatter={(d) => date(d, 'short')} />
                      <YAxis domain={[1, 5]} ticks={[1, 2, 3, 4, 5]} {...axis} />
                      <ChartTooltip cursor={{ stroke: 'var(--line-strong)' }} content={<ChartTip format={(d) => date(d, 'short')} />} />
                      <Line type="monotone" name={t.mood.energy} dataKey="energy" stroke="var(--chart-1)" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
                      <Line type="monotone" name={t.mood.motivation} dataKey="motivation" stroke="var(--chart-5)" strokeWidth={2.5} dot={false} activeDot={{ r: 5 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </>
            )}
          </Card>
          <Card className="c5"><SectionHead title={t.mood.influences} text={t.mood.influencesText} />{influences.length ? <BarList items={influences.map(([k, n]) => ({ key: k, label: t.influence[k as keyof typeof t.influence], value: n, text: fill(t.mood.times, { n }) }))} /> : <p className="muted">{t.insights.noData}</p>}</Card>

          <Card look="flat" className="reflections">
            <SectionHead title={t.mood.reflections} />
            {!notes.length && <p className="muted">{t.mood.reflectionsEmpty}</p>}
            <ul>{notes.map((e) => <li key={e.id}><span className="xs muted">{date(e.date, 'weekday')}</span><p>{tx(e.note)}</p><span className="row row--wrap">{e.feelings.map((f) => <span key={f.key} className={`tag tone-${MOODS[f.key]}`}>{t.moods[f.key]}</span>)}</span></li>)}</ul>
          </Card>
        </div>
      )}
      {open && <CheckIn onClose={() => setOpen(false)} />}
      {removing && <ConfirmModal title={t.mood.deleteEntry} action={t.common.delete} onClose={() => setRemoving(null)} onConfirm={() => { update((d) => ({ ...d, moods: without(d.moods, removing.id) })); toast(t.common.deleted) }} />}
    </>
  )
}
