import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { IconButton } from '@/components/ui'
import { useI18n } from '@/hooks/useI18n'
import { loadRecording, synthesizeMurmur } from '@/services/audio'
import type { Person } from '@/types'
import { clock } from '@/utils/text'
import { Waveform } from './Waveform'

/** Only one introduction plays at a time. */
let playing: HTMLAudioElement | null = null

export function AudioPlayer({ person, height, note = true }: { person: Person; height?: number; note?: boolean }) {
  const { t } = useI18n()
  const voice = person.voice
  const audio = useRef<HTMLAudioElement | null>(null)
  const [on, setOn] = useState(false)
  const [time, setTime] = useState(0)

  useEffect(() => {
    setTime(0)
    setOn(false)
    return () => {
      const a = audio.current
      a?.pause()
      if (a?.src.startsWith('blob:')) URL.revokeObjectURL(a.src)
      audio.current = null
    }
  }, [person.id, voice?.kind, voice?.duration, voice?.peaks])

  if (!voice || voice.kind === 'text') return null

  const element = () => {
    if (audio.current) return audio.current
    const pitch = 118 + (person.id.charCodeAt(0) % 9) * 11
    const src = (voice.kind === 'recorded' && loadRecording(person.id)) || synthesizeMurmur(voice.peaks, voice.duration, pitch)
    const a = new Audio(src)
    a.ontimeupdate = () => setTime(a.currentTime)
    a.onplay = () => setOn(true)
    a.onpause = () => setOn(false)
    a.onended = () => { setOn(false); setTime(0) }
    audio.current = a
    return a
  }
  const toggle = () => {
    const a = element()
    if (!a.paused) return a.pause()
    if (playing && playing !== a) playing.pause()
    playing = a
    a.play().catch(() => setOn(false))
  }
  const seek = (value: number) => {
    element().currentTime = value
    setTime(value)
  }
  return (
    <div className="player">
      <div className="player__row">
        <IconButton look="solid" tip="none" label={on ? t.voice.pausePlay : t.voice.play} onClick={toggle}>{on ? <Pause size={18} /> : <Play size={18} />}</IconButton>
        <div className="grow">
          <div className="wave-wrap">
            <Waveform peaks={voice.peaks} progress={time / voice.duration} height={height} />
            <input type="range" min={0} max={voice.duration} step={0.5} value={Math.min(time, voice.duration)} aria-label={t.voice.seek} aria-valuetext={clock(time)} onChange={(e) => seek(Number(e.target.value))} />
          </div>
          <div className="player__time"><span>{clock(time)}</span><span>{clock(voice.duration)}</span></div>
        </div>
      </div>
      {note && <p className="hint">{voice.kind === 'recorded' ? t.voice.recordedLabel : t.voice.demoLabel}</p>}
    </div>
  )
}
