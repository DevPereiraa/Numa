import { useState } from 'react'
import { Eye } from 'lucide-react'
import { ProfileView } from '@/components/profile/ProfileView'
import { Tabs } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useI18n } from '@/hooks/useI18n'
import type { Audience } from '@/types'

export default function MyProfile() {
  const { t } = useI18n()
  const { me } = useData()
  const [audience, setAudience] = useState<Audience>('self')
  return (
    <>
      <div className="preview-bar">
        <span className="small muted row"><Eye size={16} />{audience === 'self' ? t.privacy.viewAs : t.privacy.previewing}</span>
        <Tabs label={t.privacy.viewAs} value={audience} onChange={setAudience} items={[{ value: 'self', label: t.privacy.viewSelf }, { value: 'team', label: t.privacy.viewTeam }, { value: 'org', label: t.privacy.viewOrg }, { value: 'manager', label: t.privacy.viewManager }]} />
      </div>
      <ProfileView key={me.id + audience} person={me} audience={audience} own={audience === 'self'} />
    </>
  )
}
