import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { X } from 'lucide-react'
import type { Tone } from '@/types'

export const Tag = ({ tone, outline, children, onRemove, removeLabel }: { tone?: Tone; outline?: boolean; children: ReactNode; onRemove?: () => void; removeLabel?: string }) => (
  <span className={`tag ${tone ? `tone-${tone}` : ''} ${outline ? 'tag--outline' : ''}`}>
    {children}
    {onRemove && <button type="button" className="tag__x" aria-label={removeLabel} onClick={onRemove}><X size={13} /></button>}
  </span>
)
export const ToggleTag = ({ on, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { on: boolean }) => (
  <button type="button" className="tag" aria-pressed={on} {...rest}>{children}</button>
)
export const Badge = ({ kind, children }: { kind?: 'good' | 'warn'; children: ReactNode }) => (
  <span className={`badge ${kind ? `badge--${kind}` : ''}`}>{children}</span>
)
