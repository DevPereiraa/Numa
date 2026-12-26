import { Menu, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { IconButton, Tabs } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { usePreferences } from '@/contexts/PreferencesContext'
import { useI18n } from '@/hooks/useI18n'
import { Logo } from './Logo'
import { matches, mobileTabs, navFor } from './navConfig'
import { LANGS, ModeSwitch } from './Topbar'

export function MobileNav() {
  const { t } = useI18n()
  const { mode } = useData()
  const { pathname } = useLocation()
  const [open, setOpen] = useState(false)
  useEffect(() => setOpen(false), [pathname])
  const tabs = mobileTabs(mode)
  const inTabs = tabs.some((p) => matches(pathname, p))
  return (
    <>
      <nav className="tabbar" aria-label={t.nav.main}>
        {tabs.map((p) => (
          <Link key={p.path} to={p.path} aria-current={matches(pathname, p) ? 'page' : undefined}><p.icon size={21} /><span>{p.label === 'directory' || p.label === 'oneOnOnes' ? t.nav[`${p.label}Short`] : t.nav[p.label]}</span></Link>
        ))}
        <button type="button" aria-expanded={open} aria-current={!inTabs ? 'true' : undefined} onClick={() => setOpen(true)}><Menu size={21} /><span>{t.nav.more}</span></button>
      </nav>
      {open && <MoreSheet onClose={() => setOpen(false)} />}
    </>
  )
}

function MoreSheet({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()
  const { mode } = useData()
  const { theme, setTheme, lang, setLang } = usePreferences()
  const { pathname } = useLocation()
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    const key = (e: globalThis.KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', key)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', key)
    }
  }, [onClose])
  return (
    <div className="sheet" role="dialog" aria-modal="true" aria-label={t.nav.main}>
      <div className="row row--between"><Logo /><IconButton label={t.common.close} tip="none" autoFocus onClick={onClose}><X size={20} /></IconButton></div>
      <ModeSwitch />
      {navFor(mode).map((g) => (
        <section key={g.key}>
          <h2>{t.nav[g.key]}</h2>
          <ul>{g.pages.map((p) => <li key={p.path}><Link to={p.path} onClick={onClose} aria-current={matches(pathname, p) ? 'page' : undefined}><p.icon size={19} />{t.nav[p.label]}</Link></li>)}</ul>
        </section>
      ))}
      <section className="stack">
        <Tabs label={t.nav.language} value={lang} onChange={setLang} items={LANGS} />
        <Tabs label={t.nav.theme} value={theme} onChange={setTheme} items={[{ value: 'light', label: t.nav.light }, { value: 'dark', label: t.nav.dark }]} />
      </section>
    </div>
  )
}
