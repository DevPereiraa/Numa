import { useState } from 'react'
import { Download, RotateCcw } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { PageHeader } from '@/components/layout/PageHeader'
import { EditProfileModal, InterestsModal } from '@/components/modals/ProfileModals'
import { DemoProfiles, LANGS } from '@/components/navigation/Topbar'
import { Button, Card, ConfirmModal, PersonLine, SectionHead, SectionVisibility, Switch, Tabs, VISIBILITIES, VISIBILITY_ICON } from '@/components/ui'
import { useData } from '@/contexts/DataContext'
import { usePreferences } from '@/contexts/PreferencesContext'
import { useToast } from '@/contexts/ToastContext'
import { fill, useI18n } from '@/hooks/useI18n'
import { MIN_GROUP } from '@/services/privacy'
import type { NotificationKey, SectionKey } from '@/types'

const TABS = ['profile', 'privacy', 'notifications', 'account', 'organization', 'preferences'] as const
type Tab = (typeof TABS)[number]

export default function Settings() {
  const { t } = useI18n()
  const [params, setParams] = useSearchParams()
  const tab = TABS.find((x) => x === params.get('tab')) ?? 'privacy'
  const Panel = { profile: ProfilePanel, privacy: PrivacyPanel, notifications: NotificationsPanel, account: AccountPanel, organization: OrganizationPanel, preferences: PreferencesTab }[tab]
  return (
    <>
      <PageHeader title={t.settings.title} lead={t.settings.storage} />
      <Tabs<Tab> label={t.settings.title} value={tab} onChange={(v) => setParams({ tab: v }, { replace: true })} items={TABS.map((x) => ({ value: x, label: t.settings[x] }))} />
      <div className="settings"><Panel /></div>
    </>
  )
}

function ProfilePanel() {
  const { t, interest } = useI18n()
  const { me } = useData()
  const [open, setOpen] = useState<'profile' | 'interests' | null>(null)
  return (
    <Card className="stack stack--lg"><SectionHead title={t.settings.profile} text={t.settings.profileText} /><PersonLine person={me} size={76} link={false} /><div className="row row--wrap"><Button variant="primary" onClick={() => setOpen('profile')}>{t.profile.editProfile}</Button><Link className="btn btn--soft" to="/profile">{t.nav.profile}</Link></div>
      <div className="stack"><h3>{t.settings.interests}</h3><div className="row row--wrap">{me.interests.map((i) => <span key={i} className="tag">{interest(i)}</span>)}</div><Button small style={{ justifySelf: 'start' }} onClick={() => setOpen('interests')}>{t.common.edit}</Button></div>
      {open === 'profile' && <EditProfileModal onClose={() => setOpen(null)} />}{open === 'interests' && <InterestsModal onClose={() => setOpen(null)} />}
    </Card>
  )
}

function PrivacyPanel() {
  const { t } = useI18n()
  const { me, db, updatePerson, settings, updateSettings } = useData()
  const toast = useToast()
  const sections = Object.keys(t.sections) as SectionKey[]
  return (
    <div className="grid stretch">
      <Card className="c7">
        <SectionHead title={t.settings.privacy} text={t.settings.privacyLead} />
        <ul className="setting-rows">{sections.map((s) => <li key={s}><span>{t.sections[s]}</span><SectionVisibility section={s} /></li>)}</ul>
        <Button small style={{ marginTop: 18 }} onClick={() => { updatePerson(me.id, { visibility: Object.fromEntries(sections.map((s) => [s, 'private'])) as typeof me.visibility }); toast(t.settings.privateAllDone) }}>{t.settings.privateAll}</Button>
      </Card>
      <div className="c5 stack">
        <Card tone="lilac"><h3>{t.settings.everyLevel}</h3><ul className="levels">{VISIBILITIES.map((v) => { const Icon = VISIBILITY_ICON[v]; return <li key={v}><Icon size={18} /><span><strong>{t.privacy[v]}</strong><br />{fill(t.privacy[`${v}Text`], { org: db.org.name })}</span></li> })}</ul></Card>
        <Card><Switch checked={settings.includeInAggregates} onChange={(v) => updateSettings({ includeInAggregates: v })} label={t.settings.aggregates} text={fill(t.mood.aggregateText, { n: MIN_GROUP })} /><Switch checked={settings.suggestConnections} onChange={(v) => updateSettings({ suggestConnections: v })} label={t.settings.connections} /></Card>
        <p className="hint">{t.privacy.demoNote}</p>
      </div>
    </div>
  )
}

function NotificationsPanel() {
  const { t } = useI18n()
  const { settings, updateSettings } = useData()
  const rows: [NotificationKey, string][] = [['recognition', t.settings.nRecognition], ['oneOnOnes', t.settings.nOneOnOnes], ['plans', t.settings.nPlans], ['checkIn', t.settings.nCheckIn]]
  return <Card><SectionHead title={t.settings.notifications} text={t.settings.notificationsLead} />{rows.map(([key, label]) => <Switch key={key} checked={settings.notifications[key]} label={label} onChange={(v) => updateSettings({ notifications: { ...settings.notifications, [key]: v } })} />)}</Card>
}

function AccountPanel() {
  const { t } = useI18n()
  const { me, db, settings, reset } = useData()
  const toast = useToast()
  const [asking, setAsking] = useState(false)
  const download = () => {
    const own = <T extends { personId: string }>(list: T[]) => list.filter((x) => x.personId === me.id)
    // Other participants' private notes are not part of this person's data.
    const meetings = db.meetings.filter((m) => m.participantIds.includes(me.id)).map((m) => ({ ...m, notes: m.notes.filter((n) => n.visibility !== 'private' || n.authorId === me.id) }))
    const data = { profile: me, settings, moods: own(db.moods), goals: own(db.goals), plans: own(db.plans), notes: own(db.notes), meetings, recognitions: db.recognitions.filter((r) => r.toId === me.id || r.fromId === me.id) }
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }))
    const a = document.createElement('a')
    a.href = url
    a.download = `numa-${me.id}.json`
    a.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }
  return (
    <div className="grid stretch">
      <Card className="c6 stack"><SectionHead title={t.settings.account} text={t.settings.demoAccount} /><span className="small muted">{t.settings.current}</span><PersonLine person={me} size={60} link={false} detail={me.email} /><h3 style={{ marginTop: 14 }}>{t.nav.switchPerson}</h3><div><DemoProfiles /></div></Card>
      <div className="c6 stack">
        <Card className="stack"><h3>{t.settings.export}</h3><p className="muted small">{t.settings.exportText}</p><Button icon={<Download size={17} />} style={{ justifySelf: 'start' }} onClick={download}>{t.settings.export}</Button></Card>
        <Card look="panel" className="stack"><h3>{t.settings.reset}</h3><p className="muted small">{t.settings.resetText}</p><Button icon={<RotateCcw size={17} />} style={{ justifySelf: 'start' }} onClick={() => setAsking(true)}>{t.settings.reset}</Button></Card>
      </div>
      {asking && <ConfirmModal title={t.settings.reset} text={t.settings.resetConfirm} action={t.settings.reset} onClose={() => setAsking(false)} onConfirm={() => { reset(); toast(t.settings.resetDone) }} />}
    </div>
  )
}

function OrganizationPanel() {
  const { t, tx } = useI18n()
  const { db } = useData()
  return <Card tone="pink" className="stack stack--lg"><h2 style={{ fontSize: '2.4rem' }}>{db.org.name}</h2><p>{tx(db.org.mission)}</p><p className="small">{t.settings.orgText}</p><Link className="btn btn--primary" style={{ justifySelf: 'start' }} to="/organization">{t.settings.openOrg}</Link></Card>
}

function PreferencesTab() {
  const { t } = useI18n()
  const { theme, followsSystem, setTheme, lang, setLang, reduceMotion, setReduceMotion } = usePreferences()
  return (
    <Card className="stack stack--lg"><SectionHead title={t.settings.preferences} />
      <div className="stack"><h3>{t.settings.appearance}</h3><Tabs label={t.settings.appearance} value={followsSystem ? 'system' : theme} onChange={setTheme} items={[{ value: 'system', label: t.settings.followSystem }, { value: 'light', label: t.nav.light }, { value: 'dark', label: t.nav.dark }]} /></div>
      <div className="stack"><h3>{t.nav.language}</h3><Tabs label={t.nav.language} value={lang} onChange={setLang} items={LANGS} /></div>
      <Switch checked={reduceMotion} onChange={setReduceMotion} label={t.settings.motion} text={t.settings.motionText} />
    </Card>
  )
}
