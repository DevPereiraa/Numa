export const upsert = <T extends { id: string }>(list: T[], item: T): T[] =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list]

export const without = <T extends { id: string }>(list: T[], id: string): T[] => list.filter((x) => x.id !== id)

export const move = <T,>(list: T[], from: number, to: number): T[] => {
  if (to < 0 || to >= list.length || from === to) return list
  const next = [...list]
  next.splice(to, 0, ...next.splice(from, 1))
  return next
}

export const countBy = <T,>(items: T[], key: (item: T) => string) => {
  const counts = new Map<string, number>()
  items.forEach((i) => counts.set(key(i), (counts.get(key(i)) ?? 0) + 1))
  return [...counts.entries()].sort((a, b) => b[1] - a[1])
}

export const mean = (n: number[]) => (n.length ? n.reduce((a, b) => a + b, 0) / n.length : 0)
