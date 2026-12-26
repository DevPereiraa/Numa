import { useState } from 'react'
import { Button, Field, Input, Modal, SaveFooter, Textarea, VisibilityPicker } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { keepText, useI18n } from '@/hooks/useI18n'
import type { Note, Tone } from '@/types'
import { uid } from '@/utils/id'
import { upsert, without } from '@/utils/list'

export const TONES: Tone[] = ['yellow', 'pink', 'sky', 'mint', 'lilac', 'peach']

export function NoteModal({ note, kind = 'note', prompt, onClose }: { note?: Note; kind?: Note['kind']; prompt?: string; onClose: () => void }) {
  const { me, update } = useData()
  const { t, tx, lang } = useI18n()
  const toast = useToast()
  const type = note?.kind ?? kind
  const [title, setTitle] = useState(note ? tx(note.title) : (prompt ?? ''))
  const [text, setText] = useState(tx(note?.text))
  const [tone, setTone] = useState<Tone>(note?.tone ?? 'yellow')
  const [visibility, setVisibility] = useState(note?.visibility ?? 'private')
  const [tried, setTried] = useState(false)
  const submit = () => {
    setTried(true)
    if (!text.trim()) return
    const next: Note = { id: note?.id ?? uid('nt'), personId: me.id, kind: type, date: note?.date ?? new Date().toISOString(), title: title.trim() ? keepText(note?.title, title, lang) : undefined, text: keepText(note?.text, text, lang), tone, visibility }
    update((db) => ({ ...db, notes: upsert(db.notes, next) }))
    toast(type === 'entry' ? t.journal.saved : t.profile.noteSaved)
    onClose()
  }
  const remove = () => {
    update((db) => ({ ...db, notes: without(db.notes, note!.id) }))
    toast(t.common.deleted)
    onClose()
  }
  return (
    <Modal title={note ? t.journal.editEntry : type === 'entry' ? t.journal.write : t.profile.composerTitle} onClose={onClose} onSubmit={submit}
      footer={<SaveFooter onClose={onClose} extra={note && <Button variant="ghost" onClick={remove}>{t.common.delete}</Button>} />}>
      <div className="form">
        {type === 'entry' && <Field label={t.journal.entryTitle}><Input value={title} maxLength={90} onChange={(e) => setTitle(e.target.value)} /></Field>}
        <Field label={type === 'entry' ? t.journal.entryText : t.profile.composerPlaceholder} error={tried && !text.trim() ? t.common.required : undefined}><Textarea rows={type === 'entry' ? 9 : 4} maxLength={type === 'entry' ? 5000 : 120} value={text} onChange={(e) => setText(e.target.value)} /></Field>
        <div className="row row--between row--wrap">
          <div className="swatches" role="radiogroup" aria-label={t.journal.colour}>{TONES.map((c, i) => <button key={c} type="button" role="radio" aria-checked={tone === c} aria-label={`${t.journal.colour} ${i + 1}`} className={`tone-${c}`} onClick={() => setTone(c)} />)}</div>
          <VisibilityPicker value={visibility} onChange={setVisibility} />
        </div>
      </div>
    </Modal>
  )
}
