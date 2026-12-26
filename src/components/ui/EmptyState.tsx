import type { ReactNode } from 'react'
export const EmptyState = ({ title, text, children }: { title: string; text?: string; children?: ReactNode }) => (
  <div className="empty">
    <span className="empty__art" aria-hidden><i className="tone-sky" /><i className="tone-lilac" /><i className="tone-pink" /></span>
    <h3>{title}</h3>
    {text && <p className="small">{text}</p>}
    {children}
  </div>
)
