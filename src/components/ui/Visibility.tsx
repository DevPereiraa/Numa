import { Briefcase, Building2, Lock, Users } from 'lucide-react'
import { fill, useI18n } from '@/hooks/useI18n'
import { useData } from '@/contexts/DataContext'
import { useToast } from '@/contexts/ToastContext'
import type { SectionKey, Visibility } from '@/types'
import { Dropdown } from './Dropdown'

export const VISIBILITIES: Visibility[] = ['private', 'management', 'shared', 'organization']
export const VISIBILITY_ICON = { private: Lock, management: Briefcase, shared: Users, organization: Building2 }

export function VisibilityPicker({ value, onChange, align }: { value: Visibility; onChange: (v: Visibility) => void; align?: 'start' | 'end' }) {
  const { t } = useI18n()
  const { db } = useData()
  const Icon = VISIBILITY_ICON[value]
  return (
    <Dropdown align={align} trigger={(p) => <button type="button" className="vis" aria-label={`${t.privacy.title}: ${t.privacy[value]}`} {...p}><Icon size={14} />{t.privacy[value]}</button>}>
      {(close) => (
        <div role="radiogroup" aria-label={t.privacy.title}>
          <p className="menu__title">{t.privacy.title}</p>
          {VISIBILITIES.map((v) => {
            const I = VISIBILITY_ICON[v]
            return (
              <button key={v} type="button" role="radio" aria-checked={v === value} className="menu__item" onClick={() => { onChange(v); close() }}>
                <I size={17} />
                <span>{t.privacy[v]}<small>{fill(t.privacy[`${v}Text`], { org: db.org.name })}</small></span>
              </button>
            )
          })}
        </div>
      )}
    </Dropdown>
  )
}

/** Visibility of one section of the signed-in person's profile */
export function SectionVisibility({ section, align }: { section: SectionKey; align?: 'start' | 'end' }) {
  const { me, updatePerson } = useData()
  const { t } = useI18n()
  const toast = useToast()
  return (
    <VisibilityPicker
      align={align}
      value={me.visibility[section]}
      onChange={(v) => {
        updatePerson(me.id, (p) => ({ visibility: { ...p.visibility, [section]: v } }))
        toast(fill(t.privacy.changed, { section: t.sections[section], level: t.privacy[v] }))
      }}
    />
  )
}
