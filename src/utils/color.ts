/** Lightens (amount > 0) or darkens (amount < 0) a hex colour. */
export function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16)
  const target = amount > 0 ? 255 : 0
  const mix = (c: number) => Math.round(c + (target - c) * Math.abs(amount))
  return `#${[(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => mix(c).toString(16).padStart(2, '0')).join('')}`
}

/** Blends two hex colours; weight is the share of the second one. */
export function mix(a: string, b: string, weight: number) {
  const [x, y] = [a, b].map((h) => parseInt(h.slice(1), 16))
  const at = (n: number, s: number) => (n >> s) & 255
  return `#${[16, 8, 0].map((s) => Math.round(at(x, s) * (1 - weight) + at(y, s) * weight).toString(16).padStart(2, '0')).join('')}`
}
