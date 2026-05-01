'use client'

import React, { useState, useMemo } from 'react'
import { Spinner, Alert } from '@/components/ui'
import { createClient } from '@/lib/supabase/client'

// ── Hooks ─────────────────────────────────────────────────────────────────────
import { useCalendar }       from '@/hooks/calendar/useCalendar'
import { useCalendarEvents } from '@/hooks/calendar/useCalendarEvents'
import { useCalendarSync }   from '@/hooks/calendar/useCalendarSync'

// ── Component imports ─────────────────────────────────────────────────────────
import { CalendarView }   from '@/components/calendar/CalendarView'
import { EventForm }      from '@/components/calendar/EventForm'
import { CalendarHeader } from '@/components/calendar/CalendarHeader'
import { CalendarSync }   from '@/components/calendar/CalendarSync'
import { EventDetailModal, TaskDetailModal } from '@/components/calendar/EventItem'
import type { CalendarEvent } from '@/components/calendar/types'
import type { Task } from '@/types/database'

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function CalendarPage() {
  const supabase = useMemo(() => createClient(), [])

  // ── ナビゲーション・表示状態 ────────────────────────────────────────────────
  const cal = useCalendar()

  // ── イベント・タスクデータ ───────────────────────────────────────────────────
  const calEvents = useCalendarEvents({
    supabase,
    getCurrentRange: cal.getCurrentRange,
  })

  // ── 同期 ────────────────────────────────────────────────────────────────────
  const calSync = useCalendarSync({
    getCurrentRange: cal.getCurrentRange,
    setEvents:       calEvents.setEvents,
    setTasks:        calEvents.setTasks,
    fetchEvents:     calEvents.fetchEvents,
  })

  // ── モーダル状態（ページ固有） ──────────────────────────────────────────────
  const [selectedDate,  setSelectedDate]  = useState<Date | null>(null)
  const [showForm,      setShowForm]      = useState(false)
  const [editingEvent,  setEditingEvent]  = useState<CalendarEvent | null>(null)
  const [viewingEvent,  setViewingEvent]  = useState<CalendarEvent | null>(null)
  const [viewingTask,   setViewingTask]   = useState<Task | null>(null)
  const [isSaving,      setIsSaving]      = useState(false)
  const [isDeleting,    setIsDeleting]    = useState(false)

  // ── イベントハンドラ ────────────────────────────────────────────────────────
  const handleDayClick   = (day: Date) => { setSelectedDate(day); setEditingEvent(null); setShowForm(true) }
  const handleEventClick = (event: CalendarEvent) => setViewingEvent(event)
  const handleTaskClick  = (task: Task) => setViewingTask(task)
  const handleAddClick   = () => { setSelectedDate(null); setEditingEvent(null); setShowForm(true) }
  const handleEditEvent  = (event: CalendarEvent) => { setViewingEvent(null); setEditingEvent(event); setShowForm(true) }

  const handleEventMove = async (
    eventId: string,
    targetDay: Date,
    orig: { startDT?: string; endDT?: string; startDate?: string },
    slotDrop?: boolean,
  ) => {
    const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
    let body: Record<string, unknown>
    if (orig.startDT) {
      const origStart = new Date(orig.startDT)
      const duration  = orig.endDT ? new Date(orig.endDT).getTime() - origStart.getTime() : 60 * 60 * 1000
      const newStart  = new Date(targetDay)
      if (!slotDrop) {
        // 月表示: 日付のみ変更、元の時刻を維持
        newStart.setHours(origStart.getHours(), origStart.getMinutes(), 0, 0)
      }
      // slotDrop=true (週/日表示): targetDay にドロップ先の時刻が設定済み
      const newEnd = new Date(newStart.getTime() + duration)
      body = {
        start: { dateTime: newStart.toISOString(), timeZone },
        end:   { dateTime: newEnd.toISOString(),   timeZone },
      }
    } else {
      const fmt = (n: number) => String(n).padStart(2, '0')
      const y = targetDay.getFullYear(), m = fmt(targetDay.getMonth() + 1), d = fmt(targetDay.getDate())
      const nextDay = new Date(targetDay); nextDay.setDate(nextDay.getDate() + 1)
      const ny = nextDay.getFullYear(), nm = fmt(nextDay.getMonth() + 1), nd = fmt(nextDay.getDate())
      body = { start: { date: `${y}-${m}-${d}` }, end: { date: `${ny}-${nm}-${nd}` } }
    }
    try {
      const res  = await fetch(`/api/calendar/events/${eventId}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      const json = (await res.json()) as { event?: import('@/components/calendar/types').CalendarEvent; error?: string }
      if (res.ok && json.event) {
        calEvents.setEvents((prev) => prev.map((e) => (e.id === eventId ? json.event! : e)))
      } else {
        calEvents.setError(json.error ?? '移動に失敗しました。')
      }
    } catch {
      calEvents.setError('ネットワークエラーが発生しました。')
    }
  }

  const handleTaskMove = async (taskId: string, targetDay: Date, slotDrop?: boolean) => {
    let newDueDate: string
    if (slotDrop) {
      // Week/day view: use the drop slot's hour directly
      newDueDate = targetDay.toISOString()
    } else {
      // Month view: preserve original task time
      const originalTask = calEvents.tasks.find((t) => t.id === taskId)
      if (originalTask?.due_date) {
        const orig = new Date(originalTask.due_date)
        const moved = new Date(targetDay)
        moved.setHours(orig.getHours(), orig.getMinutes(), 0, 0)
        newDueDate = moved.toISOString()
      } else {
        const y = targetDay.getFullYear()
        const mo = String(targetDay.getMonth() + 1).padStart(2, '0')
        const d = String(targetDay.getDate()).padStart(2, '0')
        newDueDate = `${y}-${mo}-${d}`
      }
    }
    try {
      const res  = await fetch(`/api/tasks/${taskId}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ due_date: newDueDate }),
      })
      if (res.ok) {
        calEvents.setTasks((prev) => prev.map((t) => t.id === taskId ? { ...t, due_date: newDueDate } : t))
      } else {
        const json = (await res.json()) as { error?: string }
        calEvents.setError(json.error ?? '移動に失敗しました。')
      }
    } catch {
      calEvents.setError('ネットワークエラーが発生しました。')
    }
  }

  const handleDeleteEvent = async (eventId: string) => {
    setIsDeleting(true)
    const success = await calEvents.handleDeleteEvent(eventId)
    if (success) setViewingEvent(null)
    setIsDeleting(false)
  }

  const handleSubmitEvent = async (data: Parameters<typeof calEvents.handleSubmitEvent>[0]) => {
    setIsSaving(true)
    try {
      await calEvents.handleSubmitEvent(data, editingEvent)
      setShowForm(false); setEditingEvent(null)
    } finally {
      setIsSaving(false)
    }
  }

  const handleSubmitTask = async (data: Parameters<typeof calEvents.handleSubmitTask>[0]) => {
    setIsSaving(true)
    try {
      await calEvents.handleSubmitTask(data)
      setShowForm(false)
    } finally {
      setIsSaving(false)
    }
  }

  // ── レンダリング ────────────────────────────────────────────────────────────

  return (
    <div style={{ padding: 'var(--space-8)', maxWidth: '1200px', margin: '0 auto' }}>
      <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>

      {/* ページヘッダー */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <h2 style={{ fontSize: 'var(--text-title-2)', fontWeight: 700, color: 'var(--color-foreground)', letterSpacing: 'var(--tracking-title-2)', margin: 0 }}>
          カレンダー
        </h2>
        <p style={{ fontSize: 'var(--text-callout)', color: 'var(--color-foreground-secondary)', margin: 'var(--space-2) 0 var(--space-3)' }}>
          スケジュールを管理して、大切な予定・タスクを把握しましょう。
        </p>
        {/* 凡例 */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
          {[
            { color: 'var(--color-primary)', label: '予定' },
            { color: 'var(--color-success)', label: 'タスク（期日）' },
          ].map(({ color, label }) => (
            <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
              <span style={{
                display: 'inline-block', width: '10px', height: '10px', borderRadius: '2px',
                backgroundColor: `color-mix(in srgb, ${color} 30%, transparent)`,
                border: `1px solid color-mix(in srgb, ${color} 60%, transparent)`,
              }} />
              <span style={{ fontSize: 'var(--text-caption-1)', color: 'var(--color-foreground-secondary)' }}>{label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* エラーアラート */}
      {calEvents.error && (
        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Alert
            variant={calEvents.isPermissionError ? 'warning' : 'error'}
            title={calEvents.isPermissionError ? 'カレンダー連携が必要です' : 'エラーが発生しました'}
            message={calEvents.error}
            dismissible
            onDismiss={() => calEvents.setError(null)}
          />
        </div>
      )}

      {/* カレンダーヘッダー */}
      <CalendarHeader
        viewMode={cal.viewMode}
        navigationLabel={cal.navigationLabel}
        isOnToday={cal.isOnToday}
        onPrev={cal.goToPrev}
        onNext={cal.goToNext}
        onToday={cal.goToToday}
        onViewChange={cal.setViewMode}
        onAdd={handleAddClick}
        syncSlot={
          <CalendarSync
            syncing={calSync.syncing}
            lastSyncedAt={calSync.lastSyncedAt}
            syncError={calSync.syncError}
            conflictsResolved={calSync.conflictsResolved}
            onSync={calSync.handleSync}
          />
        }
      />

      {/* カレンダーグリッド */}
      {calEvents.loading ? (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          padding: 'var(--space-24) var(--space-8)',
          backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-elevation-1)', gap: 'var(--space-4)',
        }}>
          <Spinner size="lg" variant="primary" aria-label="読み込み中" />
          <p style={{ fontSize: 'var(--text-callout)', color: 'var(--color-foreground-secondary)', margin: 0 }}>読み込み中...</p>
        </div>
      ) : (
        <CalendarView
          viewMode={cal.viewMode}
          days={cal.calendarDays}
          weekDays={cal.weekDays}
          currentDay={cal.currentDay}
          currentMonth={cal.currentMonth}
          events={calEvents.events}
          tasks={calEvents.tasks}
          today={cal.today}
          onDayClick={handleDayClick}
          onEventClick={handleEventClick}
          onTaskClick={handleTaskClick}
          onEventMove={handleEventMove}
          onTaskMove={handleTaskMove}
        />
      )}

      {/* モーダル */}
      <EventDetailModal
        event={viewingEvent}
        isOpen={viewingEvent !== null}
        onClose={() => setViewingEvent(null)}
        onEdit={handleEditEvent}
        onDelete={handleDeleteEvent}
        isDeleting={isDeleting}
      />
      <TaskDetailModal
        task={viewingTask}
        isOpen={viewingTask !== null}
        onClose={() => setViewingTask(null)}
      />
      <EventForm
        isOpen={showForm}
        onClose={() => { setShowForm(false); setEditingEvent(null); setSelectedDate(null) }}
        editingEvent={editingEvent}
        initialDate={selectedDate}
        onSubmitEvent={handleSubmitEvent}
        onSubmitTask={handleSubmitTask}
        isSaving={isSaving}
      />
    </div>
  )
}
