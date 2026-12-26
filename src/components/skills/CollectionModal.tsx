import { useState } from 'react'
import { Button, Field, Input, Modal, SaveFooter, ToggleTag } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import { keepText, useI18n } from '@/hooks/useI18n'
import { SKILLS } from '@/mocks/catalog'
import type { SkillCollection } from '@/types'
import { uid } from '@/utils/id'
import { upsert, without } from '@/utils/list'

export function CollectionModal({ collection, onClose }: { collection?: SkillCollection; onClose: () => void }) {
  const { t, tx, skill, lang, compare } = useI18n()
  const { me, update } = useData()
  const toast = useToast()
  const [name, setName] = useState(tx(collection?.name))
  const [ids, setIds] = useState(collection?.skillIds ?? [])
  const [tried, setTried] = useState(false)
  const submit = () => {
    setTried(true)
    if (!name.trim() || !ids.length) return
    update((d) => ({ ...d, collections: upsert(d.collections, { id: collection?.id ?? uid('c'), createdBy: collection?.createdBy ?? me.id, name: keepText(collection?.name, name, lang), skillIds: ids }) }))
    toast(t.skills.created)
    onClose()
  }
  return (
    <Modal wide title={collection ? tx(collection.name) : t.skills.newCollection} onClose={onClose} onSubmit={submit} footer={<SaveFooter onClose={onClose} extra={collection && <Button variant="ghost" onClick={() => { update((d) => ({ ...d, collections: without(d.collections, collection.id) })); toast(t.common.deleted); onClose() }}>{t.common.delete}</Button>} />}>
      <div className="form">
        <Field label={t.skills.collectionName} error={tried && !name.trim() ? t.common.required : undefined}><Input value={name} maxLength={60} onChange={(e) => setName(e.target.value)} /></Field>
        <span className="label">{t.skills.choose}</span>
        {tried && !ids.length && <span className="error">{t.common.required}</span>}
        <div className="row row--wrap">{[...new Set([...Object.keys(SKILLS), ...ids])].sort((a, b) => compare(skill(a), skill(b))).map((id) => <ToggleTag key={id} on={ids.includes(id)} onClick={() => setIds((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]))}>{skill(id)}</ToggleTag>)}</div>
      </div>
    </Modal>
  )
}
