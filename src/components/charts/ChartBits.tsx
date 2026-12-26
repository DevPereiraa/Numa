import type { ReactNode } from 'react'

/** Shared look for every Recharts plot, driven by theme tokens. */
export const axis = { stroke: 'var(--line)', tick: { fill: 'var(--ink-2)', fontSize: 12 }, tickLine: false, axisLine: false } as const
export const grid = { stroke: 'var(--line)', vertical: false } as const

interface TipProps { active?: boolean; label?: string | number; payload?: { name?: string | number; value?: unknown; color?: string }[] }
export const ChartTip = ({ active, payload, label, format }: TipProps & { format?: (label: string) => string }) =>
  active && payload?.length ? (
    <div className="chart-tip">
      <strong>{format ? format(String(label)) : label}</strong>
      {payload.map((p) => <span key={String(p.name)}><i className="dot" style={{ background: p.color }} />{p.name}: {String(p.value)}</span>)}
    </div>
  ) : null

export const DataTable = ({ caption, head, rows }: { caption: string; head: string[]; rows: ReactNode[][] }) => (
  <table className="table"><caption className="sr">{caption}</caption><thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j}>{c}</td>)}</tr>)}</tbody></table>
)

export const BarList = ({ items, max, color }: { items: { key: string; label: string; value: number; text?: string }[]; max?: number; color?: string }) => {
  const top = max ?? Math.max(...items.map((i) => i.value), 1)
  return <ul className="bars">{items.map((i) => <li key={i.key}><span>{i.label}</span><span className="bars__track">{i.value > 0 && <i style={{ width: `${(i.value / top) * 100}%`, ["--bar" as string]: color }} />}</span><b>{i.text ?? i.value}</b></li>)}</ul>
}
