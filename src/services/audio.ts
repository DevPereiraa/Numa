import { KEYS, read, remove, write } from './storage'

/** Recordings that did not fit in local storage, kept until the page reloads. */
const memory = new Map<string, string>()

export const loadRecording = (personId: string) => memory.get(personId) ?? read<string>(KEYS.audio(personId))

/** Returns false when the browser could not keep the recording. */
export function saveRecording(personId: string, dataUrl: string) {
  memory.delete(personId)
  if (write(KEYS.audio(personId), dataUrl)) return true
  remove(KEYS.audio(personId))
  memory.set(personId, dataUrl)
  return false
}
export function deleteRecording(personId: string) {
  memory.delete(personId)
  remove(KEYS.audio(personId))
}

export const blobToDataUrl = (blob: Blob) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })

/** A gentle hum that follows the waveform. Clearly labelled as demo audio in the interface. */
export function synthesizeMurmur(peaks: number[], seconds: number, pitch = 150): string {
  const rate = 8000
  const total = Math.floor(rate * seconds)
  const view = new DataView(new ArrayBuffer(44 + total * 2))
  const ascii = (at: number, s: string) => [...s].forEach((c, i) => view.setUint8(at + i, c.charCodeAt(0)))
  ascii(0, 'RIFF'); view.setUint32(4, 36 + total * 2, true); ascii(8, 'WAVEfmt ')
  view.setUint32(16, 16, true); view.setUint16(20, 1, true); view.setUint16(22, 1, true)
  view.setUint32(24, rate, true); view.setUint32(28, rate * 2, true); view.setUint16(32, 2, true); view.setUint16(34, 16, true)
  ascii(36, 'data'); view.setUint32(40, total * 2, true)
  let phase = 0
  for (let i = 0; i < total; i++) {
    const at = (i / total) * peaks.length
    const p = peaks[Math.floor(at)] ?? 0
    const next = peaks[Math.min(peaks.length - 1, Math.floor(at) + 1)] ?? 0
    const time = i / rate
    const syllable = 0.55 + 0.45 * Math.sin(time * 2 * Math.PI * 3.6)
    const level = (p + (next - p) * (at % 1)) * syllable * 0.22
    phase += (2 * Math.PI * pitch * (1 + 0.09 * Math.sin(time * 1.9) + 0.05 * Math.sin(time * 5.3))) / rate
    const wave = Math.sin(phase) + 0.45 * Math.sin(phase * 2) + 0.2 * Math.sin(phase * 3)
    view.setInt16(44 + i * 2, Math.max(-1, Math.min(1, wave * level)) * 32767, true)
  }
  return URL.createObjectURL(new Blob([view.buffer], { type: 'audio/wav' }))
}

/** Reduces live levels to a fixed number of bars, scaled to the loudest moment. */
export function toPeaks(levels: number[], count = 64) {
  if (!levels.length) return Array.from({ length: count }, () => 0.1)
  const max = Math.max(...levels, 0.05)
  return Array.from({ length: count }, (_, i) => {
    const from = Math.floor((i / count) * levels.length)
    const slice = levels.slice(from, Math.max(from + 1, Math.floor(((i + 1) / count) * levels.length)))
    return Math.round(Math.max(0.08, Math.max(...slice) / max) * 100) / 100
  })
}
