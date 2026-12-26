import { addDays, isAfter, isBefore, parseISO } from 'date-fns'
import { useData } from '@/contexts/DataContext'
import { checkedInToday } from '@/services/mood'
import { fill, useI18n } from './useI18n'

export interface Notice { id: string; title: string; text: string; to: string; personId?: string; when?: string }

/** Built from local data, following the person's notification preferences. */
export function useNotifications() {
  const { db, me, byId, settings, updateSettings } = useData()
  const { t, tx, date, ago } = useI18n()
  const now = new Date()
  const on = settings.notifications
  const notices: Notice[] = []

  if (on.checkIn && !checkedInToday(db.moods, me.id)) {
    notices.push({ id: `checkin-${now.toDateString()}`, title: t.notifications.checkIn, text: t.notifications.checkInText, to: '/mood' })
  }
  if (on.oneOnOnes) {
    db.meetings
      .filter((m) => !m.completed && m.participantIds.includes(me.id) && isAfter(parseISO(m.date), now) && isBefore(parseISO(m.date), addDays(now, 7)))
      .forEach((m) => {
        const other = byId(m.participantIds.find((id) => id !== me.id))
        notices.push({ id: `meet-${m.id}`, title: fill(t.notifications.oneOnOne, { name: other?.first ?? '' }), text: tx(m.title), to: `/one-on-ones?id=${m.id}`, personId: other?.id, when: date(m.date, 'short') })
      })
  }
  if (on.recognition) {
    db.recognitions
      .filter((r) => r.toId === me.id)
      .slice(0, 4)
      .forEach((r) => notices.push({ id: `rec-${r.id}`, title: fill(t.notifications.recognition, { name: byId(r.fromId)?.first ?? '' }), text: tx(r.message), to: '/recognition?tab=received', personId: r.fromId, when: ago(r.date) }))
  }
  if (on.plans) {
    db.plans
      .filter((p) => p.personId === me.id && p.status === 'active' && isBefore(parseISO(p.due), addDays(now, 30)))
      .forEach((p) => notices.push({ id: `plan-${p.id}`, title: t.notifications.plan, text: tx(p.title), to: '/development', when: date(p.due, 'short') }))
  }

  const read = new Set(settings.readNotifications)
  return {
    notices,
    isRead: (id: string) => read.has(id),
    unread: notices.filter((n) => !read.has(n.id)).length,
    markRead: (ids: string[]) => updateSettings({ readNotifications: [...new Set([...settings.readNotifications, ...ids])] }),
  }
}
