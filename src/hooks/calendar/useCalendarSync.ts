'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import type { CalendarEvent } from '@/components/calendar/types'
import type { Task } from '@/types/database'

interface Options {
  getCurrentRange: () => [Date, Date]
  setEvents: React.Dispatch<React.SetStateAction<CalendarEvent[]>>
  setTasks:  React.Dispatch<React.SetStateAction<Task[]>>
  fetchEvents: (start: Date, end: Date, silent?: boolean) => Promise<void>
}

interface SyncApiResponse {
  events?:      CalendarEvent[]
  tasks?:       Task[]
  syncedAt?:    string
  summary?:     { conflictsResolved?: number }
  pushedToGoogle?: number
  pushErrors?:  string[]
  error?:       string
  code?:        string
}

export function useCalendarSync({ getCurrentRange, setEvents, setTasks, fetchEvents }: Options) {
  const [syncing,           setSyncing]           = useState(false)
  const [lastSyncedAt,      setLastSyncedAt]      = useState<string | null>(null)
  const [syncError,         setSyncError]         = useState<string | null>(null)
  const [conflictsResolved, setConflictsResolved] = useState(0)
  const syncingRef = useRef(false)

  useEffect(() => { syncingRef.current = syncing }, [syncing])

  // 5分ごとの自動同期（サイレント fetchEvents）
  useEffect(() => {
    const id = setInterval(() => {
      if (syncingRef.current) return
      const [start, end] = getCurrentRange()
      void fetchEvents(start, end, true)
    }, 5 * 60 * 1000)
    return () => clearInterval(id)
  }, [getCurrentRange, fetchEvents])

  const handleSync = useCallback(async () => {
    setSyncing(true)
    setSyncError(null)
    try {
      const [start, end] = getCurrentRange()
      console.log('[useCalendarSync] POST /api/calendar/sync', { start: start.toISOString(), end: end.toISOString() })

      let res: Response
      try {
        res = await fetch('/api/calendar/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ start: start.toISOString(), end: end.toISOString() }),
        })
      } catch (fetchErr) {
        console.error('[useCalendarSync] fetch() threw:', fetchErr)
        setSyncError(`fetch失敗: ${fetchErr instanceof Error ? fetchErr.message : String(fetchErr)}`)
        return
      }

      console.log('[useCalendarSync] response status:', res.status)

      // text() で先に読み切ってから parse — body は一度しか読めないため
      const rawText = await res.text()
      console.log('[useCalendarSync] raw response body:', rawText.slice(0, 500))

      let json: SyncApiResponse
      try {
        json = JSON.parse(rawText) as SyncApiResponse
        console.log('[useCalendarSync] parsed json:', json)
      } catch (parseErr) {
        console.error('[useCalendarSync] JSON parse failed:', parseErr, 'body was:', rawText.slice(0, 500))
        setSyncError(`サーバーエラー (HTTP ${res.status}):\n${rawText.slice(0, 300)}`)
        return
      }

      if (!res.ok) {
        console.error('[useCalendarSync] API error:', res.status, json)
        setSyncError(
          json.code === 'calendar_permission_required'
            ? 'Googleカレンダーへのアクセス権限が必要です。再ログインしてください。'
            : (json.error ?? `同期に失敗しました (HTTP ${res.status})`)
        )
        return
      }

      if (json.events)   setEvents(json.events)
      if (json.tasks)    setTasks(json.tasks)
      if (json.syncedAt) setLastSyncedAt(json.syncedAt)
      setConflictsResolved(json.summary?.conflictsResolved ?? 0)
      if (json.pushErrors && json.pushErrors.length > 0) {
        console.warn('[useCalendarSync] pushErrors:', json.pushErrors)
        setSyncError(`Googleカレンダーへの登録に失敗したタスクがあります:\n${json.pushErrors.join('\n')}`)
      }
    } catch (err) {
      console.error('[useCalendarSync] unexpected error:', err)
      setSyncError(`予期しないエラー: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setSyncing(false)
    }
  }, [getCurrentRange, setEvents, setTasks])

  return { syncing, lastSyncedAt, syncError, conflictsResolved, handleSync }
}
