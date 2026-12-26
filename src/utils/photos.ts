import type { Person } from '@/types'

/**
 * Stock photography, cut out so it sits on the pastel tones. Each person has three crops in
 * src/assets/portraits: `<id>.webp` (whole figure), `<id>-bust.webp` and `<id>-face.webp`.
 */
type Crop = 'full' | 'bust' | 'face'
const files = import.meta.glob<string>('../assets/portraits/*.webp', { eager: true, import: 'default', query: '?url' })
const byName = new Map(Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace('.webp', ''), url]))

/** A photo the person uploaded always wins over the stock one. */
export const portrait = (person: Pick<Person, 'id' | 'photo'>, crop: Crop) => person.photo ?? byName.get(crop === 'full' ? person.id : `${person.id}-${crop}`)

/** Head-to-toe cut-outs: the header shows them whole, without fading the edges. */
const WHOLE = new Set(['marina'])
export const isWholeFigure = (person: Pick<Person, 'id' | 'photo'>) => !person.photo && WHOLE.has(person.id)

/** Reads an image chosen by the user and shrinks it so it fits in local storage. */
export async function resizeImage(file: File, max = 640): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/webp', 0.84)
}
