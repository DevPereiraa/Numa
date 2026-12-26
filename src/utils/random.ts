/** Deterministic pseudo-random numbers, so demo data and waveforms never flicker. */
export function seeded(seed: string) {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return ((h ^= h >>> 16) >>> 0) / 4294967296
  }
}

export const speechPeaks = (seed: string, count = 64) => {
  const r = seeded(seed)
  return Array.from({ length: count }, (_, i) => {
    const phrase = Math.abs(Math.sin(i * 0.42 + r() * 0.5))
    return Math.max(0.08, Math.min(1, phrase * (0.45 + r() * 0.6)))
  })
}
