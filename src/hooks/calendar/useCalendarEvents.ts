'use client'

import { useState, useEffect, useCallback } from 'react'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { CalendarEvent, EventFormData, TaskFormData } from '@/components/calendar/types'
import type { Task } from '@/types/database'

interface Options {
  supabase: SupabaseClient
  getCurrentRange: () => [Date, Date]
}

export function useCalendarEvents({ supabase, getCurrentRange }: Options) {
  const [events, setEvents]                 = useState<CalendarEvent[]>([])
  const [tasks,  setTasks]                  = useState<Task[]>([])
  const [loading, setLoading]               = useState(true)
  const [error, setError]                   = useState<string | null>(null)
  const [isPermissionError, setIsPermissionError] = useState(false)

  const fetchEvents = useCallback(async (start: Date, end: Date, silent = false) => {
    if (!silent) {
      setLoading(true)
      setError(null)
      setIsPermissionError(false)
    }
    try {
      const res = await fetch(
        `/api/calendar/events?start=${encodeURIComponent(start.toISOString())}&end=${encodeURIComponent(end.toISOString())}`
      )
      const json = (await res.json()) as { events?: CalendarEvent[]; error?: string; code?: string }
      if (!res.ok) {
        // サイレントモードでは既存表示を維持し、エラーも表示しない
        if (!silent) {
          if (json.code === 'calendar_permission_required') {
            setIsPermissionError(true)
            setError('Googleカレンダーへのアクセス権限が必要です。一度ログアウトして再ログインしてください。')
          } else {
            setError(json.error ?? 'イベントの取得に失敗しました。')
          }
          setEvents([])
        }
        return
      }
      setEvents(json.events ?? [])
    } catch {
      // サイレントモードでは通信エラーを無視して既存表示を維持する
      if (!silent) {
        setError('ネットワークエラーが発生しました。')
        setEvents([])
      }
    } finally {
      if (!silent) setLoading(false)
    }
  }, [])

  const fetchTasks = useCallback(async () => {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return
    try {
      const { data } = await supabase
        .from('tasks').select('*').eq('user_id', user.id).order('due_date', { ascending: true })
      setTasks(data ?? [])
    } catch { /* silent */ }
  }, [supabase])

  useEffect(() => {
    const [start, end] = getCurrentRange()
    void fetchEvents(start, end)
  }, [getCurrentRange, fetchEvents])

  useEffect(() => { void fetchTasks() }, [fetchTasks])

  const handleDeleteEvent = useCallback(async (eventId: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/calendar/events/${eventId}`, { method: 'DELETE' })
      if (res.ok) {
        setEvents((prev) => prev.filter((e) => e.id !== eventId))
        return true
      }
      const json = (await res.json()) as { error?: string }
      setError(json.error ?? '削除に失敗しました。')
      return false
    } catch {
      setError('ネットワークエラーが発生しました。')
      return false
    }
  }, [])

  const handleSubmitEvent = useCallback(async (
    data: EventFormData,
    editingEvent: CalendarEvent | null,
  ): Promise<void> => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    const body: Record<string, unknown> = {
      summary:     data.summary,
      description: data.description || undefined,
      location:    data.location    || undefined,
      start: { dateTime: new Date(data.startDateTime).toISOString(), timeZone },
      end:   { dateTime: new Date(data.endDateTime).toISOString(),   timeZone },
    }
    if (data.reminderMinutes !== null) {
      body.reminders = { useDefault: false, overrides: [{ method: 'popup', minutes: data.reminderMinutes }] }
    }
    const res = editingEvent
      ? await fetch(`/api/calendar/events/${editingEvent.id}`, {
          method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
        })
      : await fetch('/api/calendar/events', {
          method: 'POST',  headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
        })
    const json = (await res.json()) as { event?: CalendarEvent; error?: string }
    if (!res.ok) throw new Error(json.error ?? '保存に失敗しました。')
    if (json.event) {
      if (editingEvent)
        setEvents((prev) => prev.map((e) => (e.id === editingEvent.id ? json.event! : e)))
      else
        setEvents((prev) => [...prev, json.event!])
    }
  }, [])

  const handleSubmitTask = useCallback(async (data: TaskFormData): Promise<void> => {
    const res = await fetch('/api/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title:       data.title,
        description: data.description || null,
        priority:    data.priority,
        due_date:    data.dueDate || null,
      }),
    })
    const json = (await res.json()) as Task & { error?: string }
    if (!res.ok) throw new Error(json.error ?? 'タスクの追加に失敗しました。')
    setTasks((prev) => [...prev, json as Task])
  }, [])

  return {
    events, setEvents,
    tasks,  setTasks,
    loading, error, setError, isPermissionError,
    fetchEvents, fetchTasks,
    handleDeleteEvent, handleSubmitEvent, handleSubmitTask,
  }
}
