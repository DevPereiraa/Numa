export interface Packed { x: number; y: number; r: number }

/**
 * Packs circles into a loose, wide cluster. Circles may touch and slightly
 * overlap, which is what gives the mood field its soft, organic outline.
 */
export function packCircles(radii: number[], { overlap = 0.1, stretch = 1.9 } = {}) {
  const order = radii.map((r, i) => ({ r, i })).sort((a, b) => b.r - a.r)
  const placed: (Packed & { i: number })[] = []
  for (const { r, i } of order) {
    if (!placed.length) {
      placed.push({ x: 0, y: 0, r, i })
      continue
    }
    let best: { x: number; y: number; d: number } | null = null
    for (const p of placed) {
      for (let a = 0; a < 48; a++) {
        const angle = (a / 48) * Math.PI * 2
        const dist = (p.r + r) * (1 - overlap)
        const x = p.x + Math.cos(angle) * dist
        const y = p.y + Math.sin(angle) * dist
        const free = placed.every((q) => Math.hypot(q.x - x, q.y - y) >= (q.r + r) * (1 - overlap) - 0.01)
        if (!free) continue
        const d = Math.hypot(x / stretch, y)
        if (!best || d < best.d) best = { x, y, d }
      }
    }
    placed.push({ x: best?.x ?? 0, y: best?.y ?? 0, r, i })
  }
  const minX = Math.min(...placed.map((p) => p.x - p.r))
  const maxX = Math.max(...placed.map((p) => p.x + p.r))
  const minY = Math.min(...placed.map((p) => p.y - p.r))
  const maxY = Math.max(...placed.map((p) => p.y + p.r))
  const circles: Packed[] = []
  placed.forEach((p) => (circles[p.i] = { x: p.x - minX, y: p.y - minY, r: p.r }))
  return { circles, width: maxX - minX, height: maxY - minY }
}
