import { useState } from 'react'
import { Mic, Pause, Play, Square, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { AudioPlayer } from '@/components/audio/AudioPlayer'
import { Waveform } from '@/components/audio/Waveform'
import { PageHeader } from '@/components/layout/PageHeader'
import { Avatar, Badge, Button, Card, ConfirmModal, fullName, SectionHead, SectionVisibility, Textarea } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { keepText, useI18n } from '@/hooks/useI18n'
import { canRecord, MAX_SECONDS, useRecorder, type Take } from '@/hooks/useRecorder'
import { blobToDataUrl, deleteRecording, saveRecording } from '@/services/audio'
import { clock } from '@/utils/text'

export default function MyVoice() {
  const { t, tx, lang } = useI18n()
  const { me, db, can, updatePerson } = useData()
  const toast = useToast()
  const [removing, setRemoving] = useState(false)
  const [again, setAgain] = useState(false)
  const [text, setText] = useState<string | null>(null)
  const voice = me.voice
  const hasAudio = Boolean(voice && voice.kind !== 'text')
  const transcript = voice?.transcript ?? ''

  const keep = async (take: Take) => {
    let stored = true
    if (take.blob) stored = saveRecording(me.id, await blobToDataUrl(take.blob))
    else deleteRecording(me.id)
    updatePerson(me.id, { voice: { kind: take.simulated ? 'demo' : 'recorded', duration: take.duration, peaks: take.peaks, transcript } })
    setAgain(false)
    toast(stored ? t.voice.saved : t.voice.tooBig, stored ? 'ok' : 'warn')
  }
  const rec = useRecorder((take) => void keep(take))
  const active = rec.state !== 'idle'
  const supported = canRecord()
  const others = db.people.filter((p) => p.id !== me.id && p.voice && p.voice.kind !== 'text' && can(p, 'voice'))
  const value = text ?? tx(transcript)

  return (
    <>
      <PageHeader title={t.voice.title} lead={t.voice.lead} />
      <div className="grid stretch">
        <Card tone="lilac" className="c8 recorder">
          <div className="row row--between row--wrap">
            <strong>{active ? (rec.state === 'paused' ? t.voice.paused : t.voice.recording) : hasAudio && !again ? fullName(me) : t.voice.ready}</strong>
            {active ? <span className="recorder__time" role="timer">{clock(rec.seconds)} / {clock(MAX_SECONDS)}</span> : <SectionVisibility section="voice" />}
          </div>
          {active ? (
            <>
              <Waveform height={130} peaks={[...Array(Math.max(0, 64 - rec.levels.length)).fill(0.04), ...rec.levels.map((l) => Math.max(0.05, l))]} />
              {rec.simulated && <p className="small">{t.voice.simulated}</p>}
              <div className="row row--wrap">
                {rec.state === 'recording' ? <Button icon={<Pause size={17} />} onClick={rec.pause}>{t.voice.pause}</Button> : <Button icon={<Play size={17} />} onClick={rec.resume}>{t.voice.resume}</Button>}
                <Button variant="primary" icon={<Square size={15} fill="currentColor" />} onClick={rec.stop}>{t.voice.stop}</Button>
              </div>
            </>
          ) : hasAudio && !again ? (
            <>
              <AudioPlayer person={me} height={130} />
              <div className="row row--wrap"><Button icon={<Mic size={17} />} onClick={() => setAgain(true)}>{t.voice.again}</Button><Button variant="ghost" icon={<Trash2 size={17} />} onClick={() => setRemoving(true)}>{t.voice.delete}</Button></div>
            </>
          ) : (
            <>
              <button type="button" className="recorder__mic" onClick={rec.start} aria-label={t.voice.record} disabled={!supported}><Mic size={40} /></button>
              <p>{supported ? t.voice.record : t.voice.unsupported}</p>
              {(rec.denied || !supported) && <div className="notice-box" role="alert">{rec.denied && supported && <><strong>{t.voice.denied}</strong><p className="small">{t.voice.deniedText}</p></>}<Button small onClick={rec.simulate}>{t.voice.simulate}</Button></div>}
              {again && <Button variant="ghost" small onClick={() => setAgain(false)}>{t.common.cancel}</Button>}
            </>
          )}
        </Card>
        <Card look="flat" className="c4 ideas"><SectionHead title={t.voice.ideas} level={2} /><ol>{[t.voice.idea1, t.voice.idea2, t.voice.idea3, t.voice.idea4].map((i) => <li key={i}>{i}</li>)}</ol></Card>

        <Card>
          <SectionHead title={t.voice.transcript} text={t.voice.transcriptText} />
          <form className="stack" onSubmit={(e) => { e.preventDefault(); updatePerson(me.id, { voice: { ...(voice ?? { kind: 'text', duration: 0, peaks: [] }), transcript: keepText(transcript, value, lang) } }); setText(null); toast(t.common.saved) }}>
            <Textarea aria-label={t.voice.transcript} rows={4} maxLength={800} value={value} placeholder={t.voice.transcriptPlaceholder} onChange={(e) => setText(e.target.value)} />
            <Button type="submit" variant="primary" disabled={text === null || text === tx(transcript)} style={{ justifySelf: 'start' }}>{t.voice.saveText}</Button>
          </form>
        </Card>
        <Card look="flat" className="voices">
          <SectionHead title={t.voice.others} text={t.voice.othersText} />
          {!others.length && <p className="muted">{t.voice.othersEmpty}</p>}
          <ul>{others.map((p) => (
            <li key={p.id} className="card">
              <Link to={`/people/${p.id}`} className="person-line"><Avatar person={p} size={52} /><span><strong>{fullName(p)}</strong><small>{tx(p.role)}</small></span></Link>
              <AudioPlayer person={p} height={38} note={false} />
              <details><summary className="link small">{t.profile.readInstead}</summary><p className="small" style={{ marginTop: 8 }}>{tx(p.voice?.transcript)}</p></details>
            </li>))}</ul>
          {others.length > 0 && <Badge>{t.voice.demoLabel}</Badge>}
        </Card>
      </div>
      {removing && <ConfirmModal title={t.voice.delete} action={t.common.delete} onClose={() => setRemoving(false)} onConfirm={() => { deleteRecording(me.id); updatePerson(me.id, { voice: tx(transcript) ? { kind: 'text', duration: 0, peaks: [], transcript } : undefined }); toast(t.voice.deleted) }} />}
    </>
  )
}
