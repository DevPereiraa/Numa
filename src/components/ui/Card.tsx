import type { HTMLAttributes, ReactNode } from 'react'
import type { Tone } from '@/types'

interface CardProps extends HTMLAttributes<HTMLElement> { look?: 'default' | 'panel' | 'flat'; tone?: Tone }
export const Card = ({ look = 'default', tone, className = '', ...rest }: CardProps) => (
  <section className={`card ${look !== 'default' ? `card--${look}` : ''} ${tone ? `card--tone tone-${tone}` : ''} ${className}`} {...rest} />
)

export const SectionHead = ({ title, text, children, level = 2 }: { title: ReactNode; text?: ReactNode; children?: ReactNode; level?: 2 | 3 }) => {
  const Heading = `h${level}` as const
  return (
    <header className="section-head">
      <div className="grow">
        <Heading>{title}</Heading>
        {text && <p className="small muted">{text}</p>}
      </div>
      {children && <div className="section-head__side">{children}</div>}
    </header>
  )
}
