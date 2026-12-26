import { useRef, useState, type ReactNode } from 'react'
import { ArrowDown, ArrowUp, GripVertical, X } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { useI18n } from '@/hooks/useI18n'
import { move } from '@/utils/list'

/** Reorder by dragging, or with the arrow buttons (keyboard and touch). */
export function SortableList({ items, label, onChange }: { items: string[]; label: (id: string) => string; onChange: (items: string[]) => void }) {
  const { t } = useI18n()
  const from = useRef<number | null>(null)
  const [over, setOver] = useState<number | null>(null)
  return (
    <ol className="sortable">
      {items.map((id, i) => (
        <li key={id} draggable className={over === i ? 'over' : ''}
          onDragStart={() => (from.current = i)} onDragOver={(e) => { e.preventDefault(); setOver(i) }} onDragEnd={() => setOver(null)}
          onDrop={(e) => { e.preventDefault(); if (from.current !== null) onChange(move(items, from.current, i)); setOver(null) }}>
          <GripVertical size={16} aria-hidden />
          <span className="grow">{label(id)}</span>
          <IconButton small look="plain" tip="none" label={`${t.common.moveUp}: ${label(id)}`} disabled={i === 0} onClick={() => onChange(move(items, i, i - 1))}><ArrowUp size={16} /></IconButton>
          <IconButton small look="plain" tip="none" label={`${t.common.moveDown}: ${label(id)}`} disabled={i === items.length - 1} onClick={() => onChange(move(items, i, i + 1))}><ArrowDown size={16} /></IconButton>
          <IconButton small look="plain" tip="none" label={`${t.common.remove}: ${label(id)}`} onClick={() => onChange(items.filter((x) => x !== id))}><X size={16} /></IconButton>
        </li>
      ))}
    </ol>
  )
}

/** One-line form: type, press Enter, keep going. */
export function QuickAdd({ placeholder, onAdd, children }: { placeholder: string; onAdd: (text: string) => void; children?: ReactNode }) {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const add = () => {
    if (!text.trim()) return
    onAdd(text.trim())
    setText('')
  }
  return (
    <div className="inline-form">
      <input className="input" value={text} placeholder={placeholder} aria-label={placeholder} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add() } }} />
      {children}
      <button type="button" className="btn btn--soft" onClick={add} disabled={!text.trim()}>{t.common.add}</button>
    </div>
  )
}
