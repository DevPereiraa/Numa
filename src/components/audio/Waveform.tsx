import type { CSSProperties } from 'react'
export function Waveform({ peaks, progress = 0, height = 46 }: { peaks: number[]; progress?: number; height?: number }) {
  const now = Math.floor(progress * peaks.length)
  return (
    <div className="wave" aria-hidden style={{ '--h': `${height}px` } as CSSProperties}>
      {peaks.map((p, i) => <i key={i} className={i < now ? 'past' : i === now && progress > 0 ? 'now' : ''} style={{ '--p': p } as CSSProperties} />)}
    </div>
  )
}
