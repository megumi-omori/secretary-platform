import type { Task } from '@/types/database'

export type { Task }

export interface CalendarEvent {
  id: string
  summary: string
  description?: string
  location?: string
  // dateTime: timed events / date: all-day events from Google Calendar
  start: { dateTime?: string; date?: string; timeZone?: string }
  end:   { dateTime?: string; date?: string; timeZone?: string }
  reminders?: {
    useDefault: boolean
    overrides?: { method: string; minutes: number }[]
  }
}

export interface EventFormData {
  summary: string
  description: string
  startDateTime: string
  endDateTime: string
  location: string
  reminderMinutes: number | null
}

export interface TaskFormData {
  title: string
  description: string
  priority: 'high' | 'medium' | 'low'
  dueDate: string
}

export type EntryType = 'event' | 'task'
export type ViewMode = 'month' | 'week' | 'day'

// ── Utility functions ───────────────────────────────────────────────────────

export function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  )
}

export function parseDateLocal(dateStr: string): Date {
  // Handle both 'YYYY-MM-DD' and 'YYYY-MM-DDTHH:MM:SS...' (Supabase timestamp) formats
  const datePart = dateStr.split('T')[0]
  const [y, m, d] = datePart.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export function toLocalDateTimeString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  )
}

export function toLocalDateString(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
}

export function formatEventTime(dateTimeStr: string | undefined): string {
  if (!dateTimeStr) return '終日'
  return new Date(dateTimeStr).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long' })
}

export function formatWeekRange(days: Date[]): string {
  return (
    days[0].toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric' }) +
    ' 〜 ' +
    days[6].toLocaleDateString('ja-JP', { month: 'long', day: 'numeric' })
  )
}

export function formatDayLabel(date: Date): string {
  return date.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' })
}

export function getCalendarDays(year: number, month: number): Date[] {
  const first = new Date(year, month, 1)
  const last  = new Date(year, month + 1, 0)
  const start = new Date(first); start.setDate(start.getDate() - start.getDay())
  const end   = new Date(last);  end.setDate(end.getDate() + (6 - end.getDay()))
  const days: Date[] = []
  const cursor = new Date(start)
  while (cursor <= end) { days.push(new Date(cursor)); cursor.setDate(cursor.getDate() + 1) }
  return days
}

export function getWeekDays(date: Date): Date[] {
  const start = new Date(date)
  start.setDate(start.getDate() - start.getDay())
  start.setHours(0, 0, 0, 0)
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start); d.setDate(d.getDate() + i); return d
  })
}

export function getEventsForDay(events: CalendarEvent[], day: Date): CalendarEvent[] {
  return events.filter((ev) => {
    if (ev.start.dateTime) return isSameDay(new Date(ev.start.dateTime), day)
    if (ev.start.date)     return isSameDay(parseDateLocal(ev.start.date), day)
    return false
  })
}

export function getTasksForDay(tasks: Task[], day: Date): Task[] {
  return tasks.filter((t) => {
    if (!t.due_date || t.status === 'completed') return false
    // タイムスタンプ形式は new Date() でブラウザのローカルタイムゾーン解釈
    // (getEventsForDay と同じ基準にして月/週表示を統一)
    if (t.due_date.includes('T')) return isSameDay(new Date(t.due_date), day)
    // date-only 形式 (YYYY-MM-DD) はローカル日付パース
    return isSameDay(parseDateLocal(t.due_date), day)
  })
}

export const WEEKDAY_LABELS = ['日', '月', '火', '水', '木', '金', '土']
export const PRIORITY_LABEL: Record<string, string> = { high: '高', medium: '中', low: '低' }
