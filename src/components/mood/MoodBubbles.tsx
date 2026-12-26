import { useMemo, type CSSProperties, type ReactNode } from 'react'
import { useI18n } from '@/hooks/useI18n'
import { MOODS } from '@/mocks/catalog'
import type { MoodKey, Tone } from '@/types'
import { packCircles } from '@/utils/pack'

export interface BubbleItem { key: string; label: string; size: number; value?: ReactNode; tone: Tone }

/** Soft cluster of circles. Text scales with the container, so it works at any width. */
export function BubbleField({ items, label, stretch }: { items: BubbleItem[]; label: string; stretch?: number }) {
  const { circles, width, height } = useMemo(() => packCircles(items.map((i) => 42 + i.size * 0.62), { stretch }), [items, stretch])
  return (
    <ul className="bubbles" aria-label={label} style={{ aspectRatio: `${width} / ${height}`, maxWidth: width * 1.35 }}>
      {items.map((item, i) => {
        const c = circles[i]
        return (
          <li key={item.key} className={`bubble tone-${item.tone}`}
            style={{ left: `${((c.x - c.r) / width) * 100}%`, top: `${((c.y - c.r) / height) * 100}%`, width: `${((c.r * 2) / width) * 100}%`, aspectRatio: '1', '--d': `${((c.r * 2) / width) * 100}cqw`, '--fs': `${((c.r * 0.4) / width) * 100}cqw`, '--delay': `${-i * 1.3}s`, '--dx': `${i % 2 ? 4 : -4}px` } as CSSProperties}>
            {item.value !== undefined && <b>{item.value}</b>}
            <span>{item.label}</span>
          </li>
        )
      })}
    </ul>
  )
}

export function MoodBubbles({ summary, limit = 7 }: { summary: { key: MoodKey; value: number }[]; limit?: number }) {
  const { t, percent } = useI18n()
  const items = useMemo(
    () => summary.slice(0, limit).map((m) => ({ key: m.key, label: t.moods[m.key], size: m.value, value: percent(m.value / 100), tone: MOODS[m.key] })),
    [summary, limit, t, percent],
  )
  return <BubbleField items={items} label={t.sections.mood} />
}
