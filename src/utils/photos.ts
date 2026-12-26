/**
 * Optional photography: drop `<person id>.png|jpg|webp` into src/assets/portraits
 * and it replaces that person's illustrated portrait. Cut-outs with a transparent
 * background work best in the profile header.
 */
const files = import.meta.glob<string>('../assets/portraits/*.{png,jpg,jpeg,webp}', { eager: true, import: 'default', query: '?url' })
const byId = new Map(Object.entries(files).map(([path, url]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), url]))
export const portraitFile = (id: string) => byId.get(id)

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
