import { useState } from 'react'
import { PenLine, Shuffle } from 'lucide-react'
import { PageHeader } from '@/components/layout/PageHeader'
import { NoteModal } from '@/components/modals/NoteModal'
import { Button, Card, EmptyState, Tabs, VISIBILITY_ICON } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { fill, useI18n } from '@/hooks/useI18n'
import type { Note } from '@/types'

type Filter = 'all' | 'entry' | 'note'
export default function MyJournal() {
  const { t, tx, date } = useI18n()
  const { db, me } = useData()
  const [filter, setFilter] = useState<Filter>('all')
  const [prompt, setPrompt] = useState(() => new Date().getDate() % 5)
  const [editing, setEditing] = useState<{ note?: Note; prompt?: string } | null>(null)
  const notes = db.notes.filter((n) => n.personId === me.id && (filter === 'all' || n.kind === filter)).sort((a, b) => b.date.localeCompare(a.date))
  const months = [...new Set(notes.map((n) => date(n.date, 'month')))]
  return (
    <>
      <PageHeader title={t.journal.title} lead={t.journal.lead}><Button variant="primary" icon={<PenLine size={17} />} onClick={() => setEditing({})}>{t.journal.write}</Button></PageHeader>
      <Card tone="sky" className="prompt">
        <p>{t.journal.prompts[prompt]}</p>
        <div className="row row--wrap"><Button variant="primary" onClick={() => setEditing({ prompt: t.journal.prompts[prompt] })}>{t.journal.usePrompt}</Button><Button variant="ghost" icon={<Shuffle size={16} />} onClick={() => setPrompt((prompt + 1) % t.journal.prompts.length)}>{t.journal.prompt}</Button></div>
      </Card>
      <div style={{ margin: '32px 0 20px' }}><Tabs<Filter> label={t.journal.title} value={filter} onChange={setFilter} items={[{ value: 'all', label: t.journal.all }, { value: 'entry', label: t.journal.entries }, { value: 'note', label: t.journal.notes }]} /></div>
      {!notes.length && <EmptyState title={t.profile.notesEmpty} text={t.journal.empty} />}
      {months.map((m) => (
        <section key={m} className="month">
          <h2 className="cap">{m}</h2>
          <ul>
            {notes.filter((n) => date(n.date, 'month') === m).map((n) => {
              const Icon = VISIBILITY_ICON[n.visibility]
              return (
                <li key={n.id}>
                  <button type="button" className={`entry entry--${n.kind} tone-${n.tone}`} onClick={() => setEditing({ note: n })}>
                    <span className="row row--between xs"><span>{date(n.date, 'short')}</span><span className="row" style={{ gap: 5 }}><Icon size={13} />{t.privacy[n.visibility]}</span></span>
                    {n.title && <strong>{tx(n.title)}</strong>}
                    <span className="entry__text">{tx(n.text)}</span>
                    {n.kind === 'entry' && <span className="xs">{fill(t.journal.words, { n: tx(n.text).split(/\s+/).length })}</span>}
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      ))}
      {editing && <NoteModal kind="entry" note={editing.note} prompt={editing.prompt} onClose={() => setEditing(null)} />}
    </>
  )
}
