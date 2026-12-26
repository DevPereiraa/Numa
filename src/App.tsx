import { lazy } from 'react'
import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { ManagementOnly } from '@/components/layout/ManagementOnly'
import { EmptyState } from '@/components/ui'
import { DataProvider } from '@/contexts/DataContext'
import { PreferencesProvider } from '@/contexts/PreferencesContext'
import { ToastProvider } from '@/contexts/ToastContext'
import { useI18n } from '@/hooks/useI18n'

const MyProfile = lazy(() => import('@/pages/MyProfile'))
const PersonProfile = lazy(() => import('@/pages/PeopleDirectory/PersonProfile'))
const MyMood = lazy(() => import('@/pages/MyMood'))
const MyDevelopment = lazy(() => import('@/pages/MyDevelopment'))
const MyVoice = lazy(() => import('@/pages/MyVoice'))
const MyJournal = lazy(() => import('@/pages/MyJournal'))
const PeopleDirectory = lazy(() => import('@/pages/PeopleDirectory'))
const Teams = lazy(() => import('@/pages/Teams'))
const SkillsTalents = lazy(() => import('@/pages/SkillsTalents'))
const Connections = lazy(() => import('@/pages/Connections'))
const TeamInsights = lazy(() => import('@/pages/TeamInsights'))
const OneOnOnes = lazy(() => import('@/pages/OneOnOnes'))
const DevelopmentPlans = lazy(() => import('@/pages/DevelopmentPlans'))
const Recognition = lazy(() => import('@/pages/Recognition'))
const Overview = lazy(() => import('@/pages/Overview'))
const Organization = lazy(() => import('@/pages/Organization'))
const Settings = lazy(() => import('@/pages/Settings'))

function NotFound() {
  const { t } = useI18n()
  return <EmptyState title={t.common.notFound} text={t.common.notFoundText}><Link className="btn btn--primary" to="/profile">{t.common.goProfile}</Link></EmptyState>
}

export default function App() {
  return (
    <PreferencesProvider>
      <ToastProvider>
        <DataProvider>
          <BrowserRouter>
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<Navigate to="/profile" replace />} />
                <Route path="profile" element={<MyProfile />} />
                <Route path="mood" element={<MyMood />} />
                <Route path="development" element={<MyDevelopment />} />
                <Route path="voice" element={<MyVoice />} />
                <Route path="journal" element={<MyJournal />} />
                <Route path="people" element={<PeopleDirectory />} />
                <Route path="people/:id" element={<PersonProfile />} />
                <Route path="teams" element={<Teams />} />
                <Route path="skills" element={<SkillsTalents />} />
                <Route path="connections" element={<Connections />} />
                <Route path="insights" element={<ManagementOnly><TeamInsights /></ManagementOnly>} />
                <Route path="one-on-ones" element={<OneOnOnes />} />
                <Route path="plans" element={<ManagementOnly><DevelopmentPlans /></ManagementOnly>} />
                <Route path="recognition" element={<Recognition />} />
                <Route path="overview" element={<Overview />} />
                <Route path="organization" element={<Organization />} />
                <Route path="settings" element={<Settings />} />
                <Route path="*" element={<NotFound />} />
              </Route>
            </Routes>
          </BrowserRouter>
        </DataProvider>
      </ToastProvider>
    </PreferencesProvider>
  )
}
