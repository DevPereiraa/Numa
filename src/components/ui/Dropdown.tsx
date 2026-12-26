import { useEffect, useRef, useState, type ReactNode } from 'react'

interface Props {
  trigger: (props: { onClick: () => void; 'aria-expanded': boolean; 'aria-haspopup': 'true' }) => ReactNode
  children: (close: () => void) => ReactNode
  align?: 'start' | 'end'
}
export function Dropdown({ trigger, children, align = 'end' }: Props) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const outside = (e: Event) => !ref.current?.contains(e.target as Node) && setOpen(false)
    const key = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      ref.current?.querySelector('button')?.focus()
    }
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', key)
    return () => {
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', key)
    }
  }, [open])
  return (
    <div className="menu" ref={ref} onBlur={(e) => e.relatedTarget && !ref.current?.contains(e.relatedTarget) && setOpen(false)}>
      {trigger({ onClick: () => setOpen((o) => !o), 'aria-expanded': open, 'aria-haspopup': 'true' })}
      {open && <div className={`menu__pop ${align === 'start' ? 'menu__pop--start' : ''}`}>{children(() => setOpen(false))}</div>}
    </div>
  )
}
