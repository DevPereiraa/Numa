import type { CSSProperties, ReactNode } from 'react'

/** One segment per step: progress reads as things done, not as a grade. */
export const StepsBar = ({ done, total, label }: { done: number; total: number; label: string }) => (
  <div className="steps-bar" role="img" aria-label={label}>{Array.from({ length: Math.max(total, 1) }, (_, i) => <i key={i} className={i < done ? 'on' : ''} />)}</div>
)

export function SegmentRing({ segments, size = 116, children }: { segments: boolean[]; size?: number; children: ReactNode }) {
  const gap = 5
  const arc = 360 / segments.length
  const point = (deg: number) => `${50 + 43 * Math.cos((deg * Math.PI) / 180)} ${50 + 43 * Math.sin((deg * Math.PI) / 180)}`
  const tones = ['lilac', 'sky', 'pink', 'yellow', 'mint', 'peach']
  return (
    <div className="ring" style={{ '--size': `${size}px` } as CSSProperties}>
      <svg viewBox="0 0 100 100" aria-hidden>
        {segments.map((on, i) => (
          <path key={i} d={`M${point(i * arc + gap)} A43 43 0 0 1 ${point((i + 1) * arc - gap)}`} fill="none" strokeWidth="9" strokeLinecap="round" stroke={on ? `var(--${tones[i % 6]})` : 'var(--line)'} />
        ))}
      </svg>
      {children}
    </div>
  )
}
