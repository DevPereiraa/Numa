import type { ReactNode } from 'react'

/** Visual hint only: the wrapped control must carry its own accessible name. */
export const Tooltip = ({ text, place = 'above', children }: { text: string; place?: 'above' | 'below' | 'end'; children: ReactNode }) => (
  <span className={`tip ${place === 'below' ? 'tip--below' : ''} ${place === 'end' ? 'tip--below tip--end' : ''}`}>
    {children}
    <span className="tip__text" aria-hidden>{text}</span>
  </span>
)
