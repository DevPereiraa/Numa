import { useState, type CSSProperties } from 'react'
import { Button, Modal, Textarea, ToggleTag } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { MOOD_KEYS, MOODS } from '@/mocks/catalog'
import type { InfluenceKey, MoodKey } from '@/types'
import { uid } from '@/utils/id'

const INFLUENCES: InfluenceKey[] = ['people', 'work', 'meetings', 'rest', 'health', 'home', 'learning', 'recognition', 'deadline']
const STEPS = 5

export function CheckIn({ onClose, initial }: { onClose: () => void; initial?: MoodKey }) {
  const { t, percent } = useI18n()
  const { me, update } = useData()
  const toast = useToast()
  const [step, setStep] = useState(1)
  const [feelings, setFeelings] = useState<Partial<Record<MoodKey, number>>>(initial ? { [initial]: 50 } : {})
  const [energy, setEnergy] = useState(3)
  const [motivation, setMotivation] = useState(3)
  const [influences, setInfluences] = useState<InfluenceKey[]>([])
  const [note, setNote] = useState('')
  const chosen = MOOD_KEYS.filter((k) => feelings[k])

  const grow = (k: MoodKey) => setFeelings((f) => ({ ...f, [k]: ((f[k] ?? 0) + 25) % 125 }))
  const save = () => {
    update((db) => ({
      ...db,
      moods: [{ id: uid('m'), personId: me.id, date: new Date().toISOString(), feelings: chosen.map((key) => ({ key, intensity: feelings[key]! })), energy, motivation, influences, note: note.trim() || undefined }, ...db.moods],
    }))
    toast(t.mood.savedToast)
    onClose()
  }
  const next = () => (step === STEPS ? save() : (step > 1 || chosen.length) && setStep(step + 1))
  const titles = [t.mood.q1, t.mood.q2, t.mood.q3, t.mood.q4, t.mood.q5]

  return (
    <Modal wide title={titles[step - 1]} onClose={onClose} onSubmit={next}
      footer={<>
        <span className="small muted grow" style={{ alignSelf: 'center' }}>{step === 1 && !chosen.length ? t.mood.pickOne : fill(t.mood.step, { n: step, total: STEPS })}</span>
        {step > 1 && <Button variant="ghost" onClick={() => setStep(step - 1)}>{t.common.back}</Button>}
        <Button variant="primary" type="submit" disabled={step === 1 && !chosen.length}>{step === STEPS ? t.mood.finish : t.common.next}</Button>
      </>}>
      <div className="checkin">
        {step === 1 && (
          <>
            <p className="muted">{t.mood.q1Hint}</p>
            <div className="checkin__field">
              {MOOD_KEYS.map((k) => {
                const v = feelings[k] ?? 0
                return (
                  <button key={k} type="button" className={`bubble tone-${MOODS[k]}`} data-on={v > 0} aria-pressed={v > 0} aria-label={`${t.moods[k]} ${percent(v / 100)}`} style={{ '--d': '110px', scale: 0.72 + v * 0.0034 } as CSSProperties} onClick={() => grow(k)}>
                    <b>{v > 0 ? percent(v / 100) : ''}</b><span>{t.moods[k]}</span>
                  </button>
                )
              })}
            </div>
          </>
        )}
        {step === 2 && <Scale value={energy} onChange={setEnergy} low={t.mood.energyLow} high={t.mood.energyHigh} label={t.mood.energy} tone="yellow" />}
        {step === 3 && <Scale value={motivation} onChange={setMotivation} low={t.mood.motivationLow} high={t.mood.motivationHigh} label={t.mood.motivation} tone="mint" />}
        {step === 4 && <div className="checkin__tags">{INFLUENCES.map((i) => <ToggleTag key={i} on={influences.includes(i)} onClick={() => setInfluences((l) => (l.includes(i) ? l.filter((x) => x !== i) : [...l, i]))}>{t.influence[i]}</ToggleTag>)}</div>}
        {step === 5 && <Textarea autoFocus rows={6} maxLength={600} value={note} aria-label={t.mood.q5} placeholder={t.mood.notePlaceholder} onChange={(e) => setNote(e.target.value)} />}
      </div>
    </Modal>
  )
}

function Scale({ value, onChange, low, high, label, tone }: { value: number; onChange: (n: number) => void; low: string; high: string; label: string; tone: string }) {
  return (
    <div>
      <div className="scale" role="radiogroup" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => <button key={n} type="button" role="radio" aria-checked={value === n} aria-label={`${n}`} className={`bubble tone-${tone}`} style={{ '--d': `${36 + n * 15}px`, width: `${9 + n * 2.6}%` } as CSSProperties} onClick={() => onChange(n)}><b>{n}</b></button>)}
      </div>
      <div className="row row--between small muted"><span>{low}</span><span>{high}</span></div>
    </div>
  )
}
