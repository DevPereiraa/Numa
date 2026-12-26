import { Bell, Check, ChevronDown, Languages, Moon, Search, Sun } from 'lucide-react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Avatar, Dropdown, fullName, IconButton } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { usePreferences } from '@/contexts/PreferencesContext'
import { useI18n, fill } from '@/hooks/useI18n'
import { useNotifications } from '@/hooks/useNotifications'
import type { Lang, Mode } from '@/types'
import { Logo } from './Logo'
import { matches, navFor, type GroupKey } from './navConfig'

export const LANGS: { value: Lang; label: string }[] = [
  { value: 'en', label: 'English' }, { value: 'pt', label: 'Português' }, { value: 'es', label: 'Español' },
]

export function Topbar({ group, onSearch }: { group?: GroupKey; onSearch: () => void }) {
  const { t } = useI18n()
  const { mode } = useData()
  const nav = navFor(mode)
  const { pathname } = useLocation()
  const current = nav.find((g) => g.key === group)
  return (
    <header className="topbar">
      <Link to="/overview" className="topbar__logo" aria-label={`Numa · ${t.nav.overview}`}><Logo /></Link>
      <nav className="groups" aria-label={t.nav.main}>
        {nav.map((g) => (
          <Link key={g.key} to={g.pages[0].path} aria-current={g.key === group ? 'true' : undefined}>{t.nav[g.key]}</Link>
        ))}
      </nav>
      <div className="topbar__tools">
        <ModeSwitch />
        <IconButton label={t.common.search} tip="below" onClick={onSearch}><Search size={19} /></IconButton>
        <span className="only-desk"><LanguageMenu /></span>
        <span className="only-desk"><ThemeButton /></span>
        <NotificationBell />
        <AccountMenu />
      </div>
      {current && (
        <nav className="subnav" aria-label={t.nav.section}>
          {current.pages.map((p) => (
            <NavLink key={p.path} to={p.path} aria-current={matches(pathname, p) ? 'page' : undefined}>{t.nav[p.label]}</NavLink>
          ))}
        </nav>
      )}
    </header>
  )
}

export function ModeSwitch() {
  const { t } = useI18n()
  const { me, mode, setMode } = useData()
  const navigate = useNavigate()
  if (me.access === 'employee') return null
  const choose = (next: Mode) => {
    setMode(next)
    navigate(next === 'management' ? '/insights' : '/profile')
  }
  return (
    <div className="mode" role="radiogroup" aria-label={t.nav.switchMode}>
      {(['employee', 'management'] as const).map((m) => (
        <button key={m} type="button" role="radio" aria-checked={mode === m} onClick={() => choose(m)}>{t.nav[`${m}Mode`]}</button>
      ))}
    </div>
  )
}

export function LanguageMenu() {
  const { t } = useI18n()
  const { lang, setLang } = usePreferences()
  return (
    <Dropdown trigger={(p) => <IconButton label={`${t.nav.language}: ${lang.toUpperCase()}`} tip="none" className="lang-btn" {...p}><Languages size={18} /><span aria-hidden>{lang.toUpperCase()}</span></IconButton>}>
      {(close) => LANGS.map((l) => (
        <button key={l.value} type="button" role="menuitemradio" aria-checked={lang === l.value} className="menu__item" lang={l.value} onClick={() => { setLang(l.value); close() }}>
          <span className="grow">{l.label}</span>{lang === l.value && <Check size={16} />}
        </button>
      ))}
    </Dropdown>
  )
}

export function ThemeButton() {
  const { t } = useI18n()
  const { theme, setTheme } = usePreferences()
  return (
    <IconButton label={theme === 'dark' ? t.nav.toLight : t.nav.toDark} tip="end" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
      {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
    </IconButton>
  )
}

function NotificationBell() {
  const { t } = useI18n()
  const { byId } = useData()
  const { notices, unread, isRead, markRead } = useNotifications()
  const navigate = useNavigate()
  return (
    <Dropdown trigger={(p) => (
      <IconButton label={unread ? `${t.notifications.title}: ${fill(t.notifications.unread, { n: unread })}` : t.notifications.title} tip="none" {...p}>
        <Bell size={19} />{unread > 0 && <span className="bell-dot" />}
      </IconButton>
    )}>
      {(close) => (
        <div className="notices">
          <div className="row row--between" style={{ padding: '6px 12px' }}>
            <strong>{t.notifications.title}</strong>
            {unread > 0 && <button type="button" className="link xs" onClick={() => markRead(notices.map((n) => n.id))}>{t.notifications.markAll}</button>}
          </div>
          {!notices.length && <p className="small muted" style={{ padding: 12 }}>{t.notifications.empty}</p>}
          {notices.map((n) => {
            const person = byId(n.personId)
            return (
              <button key={n.id} type="button" className="menu__item notice" onClick={() => { markRead([n.id]); close(); navigate(n.to) }}>
                {person ? <Avatar person={person} size={38} /> : <span className="notice__icon"><Bell size={16} /></span>}
                <span className="grow">{n.title}<small className="clamp">{n.text}</small></span>
                <span className="xs muted">{n.when}</span>
                {!isRead(n.id) && <span className="dot" style={{ background: 'var(--chart-3)' }} />}
              </button>
            )
          })}
        </div>
      )}
    </Dropdown>
  )
}

const DEMO_IDS = ['marina', 'lucas', 'theo', 'amara']

export function DemoProfiles({ onDone }: { onDone?: () => void }) {
  const { t } = useI18n()
  const { byId, me, signInAs } = useData()
  const navigate = useNavigate()
  const ids = DEMO_IDS.includes(me.id) ? DEMO_IDS : [me.id, ...DEMO_IDS]
  const access = { employee: t.nav.accessEmployee, manager: t.nav.accessManager, people: t.nav.accessPeople }
  return (
    <>
      {ids.map((id) => byId(id)).filter((p) => p !== undefined).map((p) => (
        <button key={p.id} type="button" role="menuitemradio" aria-checked={p.id === me.id} className="menu__item"
          onClick={() => { signInAs(p.id, p.access === 'employee' ? 'employee' : 'management'); onDone?.(); navigate(p.access === 'employee' ? '/profile' : '/overview') }}>
          <Avatar person={p} size={38} />
          <span className="grow">{fullName(p)}<small>{access[p.access]}</small></span>
          {p.id === me.id && <Check size={16} />}
        </button>
      ))}
    </>
  )
}

function AccountMenu() {
  const { t } = useI18n()
  const { me } = useData()
  return (
    <Dropdown trigger={(p) => <button type="button" className="account" aria-label={`${t.nav.switchPerson}: ${fullName(me)}`} {...p}><Avatar person={me} size={38} /><ChevronDown size={15} /></button>}>
      {(close) => (
        <div style={{ maxWidth: 290 }}>
          <p className="menu__title">{t.nav.switchPerson}</p>
          <DemoProfiles onDone={close} />
          <p className="xs muted" style={{ padding: '8px 12px' }}>{t.nav.switchHint}</p>
        </div>
      )}
    </Dropdown>
  )
}
