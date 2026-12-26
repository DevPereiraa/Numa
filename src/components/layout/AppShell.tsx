import { Suspense, useEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { MobileNav } from '@/components/navigation/MobileNav'
import { matches, navFor, type GroupKey } from '@/components/navigation/navConfig'
import { SearchDialog } from '@/components/navigation/SearchDialog'
import { Topbar } from '@/components/navigation/Topbar'
import { useData } from '@/contexts/DataContext'
import { useI18n } from '@/hooks/useI18n'

export function AppShell() {
  const { t } = useI18n()
  const { mode } = useData()
  const { pathname } = useLocation()
  const [searching, setSearching] = useState(false)
  const groups = navFor(mode)
  const group: GroupKey | undefined = groups.find((g) => g.pages.some((p) => matches(pathname, p)))?.key
  const page = groups.flatMap((g) => g.pages).find((p) => matches(pathname, p))

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  useEffect(() => {
    document.title = page ? `${t.nav[page.label]} · Numa` : 'Numa'
  }, [page, t])
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setSearching(true)
      }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [])

  return (
    <div className="stage" data-group={group ?? 'personal'}>
      <a className="skip" href="#main">{t.common.skip}</a>
      <div className="canvas">
        <Topbar group={group} onSearch={() => setSearching(true)} />
        <main id="main" key={pathname} tabIndex={-1}>
          <Suspense fallback={<p className="muted loading">{t.common.loading}…</p>}><Outlet /></Suspense>
        </main>
      </div>
      <MobileNav />
      {searching && <SearchDialog onClose={() => setSearching(false)} />}
    </div>
  )
}
