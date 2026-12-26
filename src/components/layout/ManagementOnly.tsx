import type { ReactNode } from 'react'
import { Button, EmptyState } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { fill, useI18n } from '@/hooks/useI18n'

/** Guards team pages. Simulated permission, like everything in services/privacy. */
export function ManagementOnly({ children }: { children: ReactNode }) {
  const { t } = useI18n()
  const { me, mode, setMode, signInAs, byId } = useData()
  if (mode === 'management') return children
  return (
    <EmptyState title={t.nav.managementOnly} text={t.nav.managementOnlyText}>
      {me.access !== 'employee'
        ? <Button variant="primary" onClick={() => setMode('management')}>{t.nav.switchTo}</Button>
        : <Button variant="primary" onClick={() => signInAs('ryan', 'management')}>{fill(t.nav.becomeManager, { name: byId('ryan')?.first ?? '' })}</Button>}
    </EmptyState>
  )
}
