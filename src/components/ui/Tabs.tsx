import type { KeyboardEvent, ReactNode } from 'react'

export function Tabs<T extends string>({ items, value, onChange, label }: { items: { value: T; label: ReactNode }[]; value: T; onChange: (v: T) => void; label: string }) {
  const onKey = (e: KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!step) return
    const next = (items.findIndex((i) => i.value === value) + step + items.length) % items.length
    onChange(items[next].value)
    ;(e.currentTarget.children[next] as HTMLElement).focus()
  }
  return (
    <div className="tabs" role="tablist" aria-label={label} onKeyDown={onKey}>
      {items.map((i) => (
        <button key={i.value} type="button" role="tab" aria-selected={i.value === value} tabIndex={i.value === value ? 0 : -1} onClick={() => onChange(i.value)}>{i.label}</button>
      ))}
    </div>
  )
}
