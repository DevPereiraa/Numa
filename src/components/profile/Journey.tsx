import { Pencil } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { useI18n } from '@/hooks/useI18n'
import type { JourneyEvent, JourneyType, Tone } from '@/types'

export const JOURNEY_TONE: Record<JourneyType, Tone> = { joined: 'lilac', role: 'sky', project: 'yellow', achievement: 'mint', learning: 'peach', recognition: 'pink', goal: 'mint', milestone: 'lilac' }

export function Journey({ events, onEdit }: { events: JourneyEvent[]; onEdit?: (e: JourneyEvent) => void }) {
  const { t, tx, date } = useI18n()
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date))
  if (!sorted.length) return <p className="muted">{t.profile.journeyEmpty}</p>
  return (
    <ol className="journey" tabIndex={0} aria-label={t.profile.journey}>
      {sorted.map((e, i) => {
        const year = e.date.slice(0, 4)
        return (
          <li key={e.id} className={`tone-${JOURNEY_TONE[e.type]}`}>
            <span className="journey__year">{year !== sorted[i - 1]?.date.slice(0, 4) ? year : ''}</span>
            <span className="journey__line"><i /></span>
            <span className="xs muted">{t.journeyType[e.type]} · {date(e.date, 'short')}</span>
            <h3>{tx(e.title)}</h3>
            {e.text && <p className="small muted">{tx(e.text)}</p>}
            {onEdit && <IconButton small look="plain" tip="none" label={`${t.common.edit}: ${tx(e.title)}`} onClick={() => onEdit(e)}><Pencil size={14} /></IconButton>}
          </li>
        )
      })}
    </ol>
  )
}
