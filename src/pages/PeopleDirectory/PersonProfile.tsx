import { ArrowLeft } from 'lucide-react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ProfileView } from '@/components/profile/ProfileView'
import { EmptyState } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { useI18n } from '@/hooks/useI18n'

export default function PersonProfile() {
  const { id } = useParams()
  const { t } = useI18n()
  const { byId, me, audience } = useData()
  const person = byId(id)
  if (id === me.id) return <Navigate to="/profile" replace />
  if (!person) return <EmptyState title={t.common.notFound} text={t.common.notFoundText} />
  return (
    <>
      <div className="preview-bar"><Link to="/people" className="btn btn--ghost btn--sm"><ArrowLeft size={16} />{t.nav.directory}</Link></div>
      <ProfileView key={person.id} person={person} audience={audience(person)} own={false} />
    </>
  )
}
