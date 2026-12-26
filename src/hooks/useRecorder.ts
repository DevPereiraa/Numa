import { useCallback, useEffect, useRef, useState } from 'react'
import { toPeaks } from '@/services/audio'

export const MAX_SECONDS = 90
export interface Take { blob: Blob | null; duration: number; peaks: number[]; simulated: boolean }
type State = 'idle' | 'recording' | 'paused'

export const canRecord = () => typeof MediaRecorder !== 'undefined' && Boolean(navigator.mediaDevices?.getUserMedia)

/** Records with the browser's own APIs, or simulates a take when there is no microphone. */
export function useRecorder(onDone: (take: Take) => void) {
  const [state, setState] = useState<State>('idle')
  const [seconds, setSeconds] = useState(0)
  const [levels, setLevels] = useState<number[]>([])
  const [simulated, setSimulated] = useState(false)
  const [denied, setDenied] = useState(false)
  const recorder = useRef<MediaRecorder | null>(null)
  const stream = useRef<MediaStream | null>(null)
  const context = useRef<AudioContext | null>(null)
  const analyser = useRef<AnalyserNode | null>(null)
  const data = useRef({ levels: [] as number[], seconds: 0 })
  const done = useRef(onDone)
  done.current = onDone

  const release = useCallback(() => {
    stream.current?.getTracks().forEach((track) => track.stop())
    context.current?.close().catch(() => {})
    stream.current = null
    context.current = null
    analyser.current = null
    recorder.current = null
  }, [])
  useEffect(() => () => {
    if (recorder.current) recorder.current.onstop = null
    release()
  }, [release])

  const begin = (sim: boolean) => {
    data.current = { levels: [], seconds: 0 }
    setLevels([])
    setSeconds(0)
    setSimulated(sim)
    setDenied(false)
    setState('recording')
  }

  const start = async () => {
    if (!canRecord()) return setDenied(true)
    try {
      const media = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.current = media
      const ctx = new AudioContext()
      const node = ctx.createAnalyser()
      node.fftSize = 512
      ctx.createMediaStreamSource(media).connect(node)
      context.current = ctx
      analyser.current = node
      const rec = new MediaRecorder(media, { audioBitsPerSecond: 24000 })
      const chunks: Blob[] = []
      rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
      rec.onstop = () => {
        done.current({ blob: new Blob(chunks, { type: rec.mimeType }), duration: Math.max(1, Math.round(data.current.seconds)), peaks: toPeaks(data.current.levels), simulated: false })
        release()
      }
      recorder.current = rec
      rec.start()
      begin(false)
    } catch {
      release()
      setDenied(true)
    }
  }

  const stop = useCallback(() => {
    setState('idle')
    if (recorder.current) recorder.current.stop()
    else done.current({ blob: null, duration: Math.max(3, Math.round(data.current.seconds)), peaks: toPeaks(data.current.levels), simulated: true })
  }, [])

  useEffect(() => {
    if (state !== 'recording') return
    const buffer = new Uint8Array(256)
    const timer = window.setInterval(() => {
      let level = Math.abs(Math.sin(data.current.seconds * 2.3)) * (0.4 + Math.random() * 0.6)
      if (analyser.current) {
        analyser.current.getByteTimeDomainData(buffer)
        level = Math.min(1, Math.sqrt(buffer.reduce((sum, v) => sum + ((v - 128) / 128) ** 2, 0) / buffer.length) * 4)
      }
      data.current.seconds += 0.1
      data.current.levels.push(level)
      setSeconds(data.current.seconds)
      setLevels(data.current.levels.slice(-64))
      if (data.current.seconds >= MAX_SECONDS) stop()
    }, 100)
    return () => window.clearInterval(timer)
  }, [state, stop])

  return {
    state, seconds, levels, simulated, denied, start, stop,
    simulate: () => begin(true),
    pause: () => { recorder.current?.pause(); setState('paused') },
    resume: () => { recorder.current?.resume(); setState('recording') },
  }
}
