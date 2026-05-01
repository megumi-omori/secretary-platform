'use client'

import React, { useState } from 'react'
import type { CalendarEvent, Task, ViewMode } from './types'
import {
  isSameDay, getEventsForDay, getTasksForDay, WEEKDAY_LABELS,
} from './types'
import { EventChip, TaskChip } from './EventItem'

// ── Drag payload types ────────────────────────────────────────────────────────

interface EventDragPayload { eventId: string; startDT?: string; endDT?: string; startDate?: string }
interface TaskDragPayload  { taskId: string; dueDate?: string | null }
type OnTaskMove = (taskId: string, targetDay: Date, slotDrop?: boolean) => void

// DataTransfer.types can be DOMStringList (no .includes) in some browsers → use Array.from
function hasDragType(e: React.DragEvent, type: string): boolean {
  return Array.from(e.dataTransfer.types).includes(type)
}

function parseEventDrag(e: React.DragEvent): EventDragPayload | null {
  try {
    const raw = e.dataTransfer.getData('application/x-calendar-event')
    return raw ? (JSON.parse(raw) as EventDragPayload) : null
  } catch { return null }
}

function parseTaskDrag(e: React.DragEvent): TaskDragPayload | null {
  try {
    const raw = e.dataTransfer.getData('application/x-calendar-task')
    return raw ? (JSON.parse(raw) as TaskDragPayload) : null
  } catch { return null }
}

// ── Task time helpers ────────────────────────────────────────────────────────

// due_date にローカル時刻が含まれていて 00:00 以外なら時間付きタスク
function isTimedTask(t: Task): boolean {
  if (!t.due_date || !t.due_date.includes('T')) return false
  const d = new Date(t.due_date)
  return d.getHours() !== 0 || d.getMinutes() !== 0
}


const HOUR_HEIGHT = 48

// ── DayCell (month grid) ──────────────────────────────────────────────────────

interface DayCellProps {
  day: Date
  isCurrentMonth: boolean
  isToday: boolean
  isSunday: boolean
  isSaturday: boolean
  visibleEvents: CalendarEvent[]
  visibleTasks: Task[]
  hiddenCount: number
  hasBorderRight: boolean
  onDayClick: (day: Date) => void
  onEventClick: (event: CalendarEvent) => void
  onTaskClick: (task: Task) => void
  onEventMove?: (eventId: string, targetDay: Date, orig: EventDragPayload, slotDrop?: boolean) => void
  onTaskMove?:  OnTaskMove
}

function DayCell({
  day, isCurrentMonth, isToday, isSunday, isSaturday,
  visibleEvents, visibleTasks, hiddenCount, hasBorderRight,
  onDayClick, onEventClick, onTaskClick, onEventMove, onTaskMove,
}: DayCellProps) {
  const [hovered, setHovered]       = useState(false)
  const [isDragOver, setIsDragOver] = useState(false)

  const dateColor = !isCurrentMonth
    ? 'var(--color-foreground-tertiary)'
    : isSunday ? 'var(--color-destructive)'
    : isSaturday ? 'var(--color-primary)'
    : 'var(--color-foreground)'

  const isCalDrag = (e: React.DragEvent) =>
    hasDragType(e, 'application/x-calendar-event') || hasDragType(e, 'application/x-calendar-task')

  const handleDragOver = (e: React.DragEvent) => {
    if (isCalDrag(e)) { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setIsDragOver(true) }
  }
  const handleDragLeave = (e: React.DragEvent) => {
    // only clear when leaving the cell itself (not entering a child element)
    if (!e.currentTarget.contains(e.relatedTarget as Node)) setIsDragOver(false)
  }
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setIsDragOver(false)
    const evPayload = parseEventDrag(e)
    if (evPayload) { onEventMove?.(evPayload.eventId, day, evPayload); return }
    const tkPayload = parseTaskDrag(e)
    if (tkPayload) { onTaskMove?.(tkPayload.taskId, day) }
  }

  return (
    <div
      role="button" tabIndex={0}
      aria-label={`${day.getFullYear()}年${day.getMonth() + 1}月${day.getDate()}日${isToday ? '（今日）' : ''}`}
      onClick={() => onDayClick(day)}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onDayClick(day) } }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        minHeight: '120px', padding: 'var(--space-2)', cursor: 'pointer',
        borderRight: hasBorderRight ? '1px solid var(--color-separator)' : 'none',
        backgroundColor: isDragOver
          ? 'color-mix(in srgb, var(--color-primary) 10%, transparent)'
          : hovered
          ? 'color-mix(in srgb, var(--color-foreground) 4%, transparent)'
          : !isCurrentMonth
          ? 'color-mix(in srgb, var(--color-background) 40%, var(--color-surface))'
          : 'transparent',
        outline: isDragOver ? '2px dashed color-mix(in srgb, var(--color-primary) 60%, transparent)' : 'none',
        outlineOffset: '-2px',
        transition: 'background-color var(--duration-fast) var(--ease-apple)',
        display: 'flex', flexDirection: 'column', gap: 'var(--space-1)',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 'var(--space-1)' }}>
        <span style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          width: '26px', height: '26px', borderRadius: 'var(--radius-full)',
          fontSize: 'var(--text-footnote)', fontWeight: isToday ? 700 : 400,
          color: isToday ? 'hsl(0, 0%, 100%)' : dateColor,
          backgroundColor: isToday ? 'var(--color-primary)' : 'transparent',
        }}>
          {day.getDate()}
        </span>
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
        {visibleEvents.map((ev) => (
          <EventChip key={ev.id} event={ev} enableDrag onClick={(e) => { e.stopPropagation(); onEventClick(ev) }} />
        ))}
        {visibleTasks.map((t) => (
          <TaskChip key={t.id} task={t} onClick={(e) => { e.stopPropagation(); onTaskClick(t) }} />
        ))}
        {hiddenCount > 0 && (
          <div style={{ fontSize: 'var(--text-caption-1)', color: 'var(--color-foreground-secondary)', paddingLeft: 'var(--space-1)', fontWeight: 500 }}>
            +{hiddenCount}件
          </div>
        )}
      </div>
    </div>
  )
}

// ── CalendarGrid (month) ──────────────────────────────────────────────────────

interface CalendarGridProps {
  days: Date[]
  currentMonth: Date
  events: CalendarEvent[]
  tasks: Task[]
  today: Date
  onDayClick: (day: Date) => void
  onEventClick: (event: CalendarEvent) => void
  onTaskClick: (task: Task) => void
  onEventMove?: (eventId: string, targetDay: Date, orig: EventDragPayload, slotDrop?: boolean) => void
  onTaskMove?:  OnTaskMove
}

function CalendarGrid({ days, currentMonth, events, tasks, today, onDayClick, onEventClick, onTaskClick, onEventMove, onTaskMove }: CalendarGridProps) {
  const weeks: Date[][] = []
  for (let i = 0; i < days.length; i += 7) weeks.push(days.slice(i, i + 7))

  return (
    <div style={{
      backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-elevation-1)', overflow: 'hidden',
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', borderBottom: '1px solid var(--color-border)' }}>
        {WEEKDAY_LABELS.map((label, i) => (
          <div key={label} style={{
            padding: 'var(--space-3) var(--space-2)', textAlign: 'center',
            fontSize: 'var(--text-caption-1)', fontWeight: 600, letterSpacing: '0.06em',
            color: i === 0 ? 'var(--color-destructive)' : i === 6 ? 'var(--color-primary)' : 'var(--color-foreground-secondary)',
          }}>
            {label}
          </div>
        ))}
      </div>
      {weeks.map((week, wi) => (
        <div key={wi} style={{
          display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
          borderBottom: wi < weeks.length - 1 ? '1px solid var(--color-separator)' : 'none',
        }}>
          {week.map((day, di) => {
            const isCurrentMonth = day.getMonth() === currentMonth.getMonth()
            const isToday = isSameDay(day, today)
            const dayEvents = getEventsForDay(events, day)
            const dayTasks  = getTasksForDay(tasks, day)
            const allItems  = dayEvents.length + dayTasks.length
            const visibleEvents = dayEvents.slice(0, Math.min(3, dayEvents.length))
            const visibleTasks  = dayTasks.slice(0, Math.max(0, 3 - visibleEvents.length))
            const hiddenCount   = allItems - visibleEvents.length - visibleTasks.length
            return (
              <DayCell
                key={day.toISOString()}
                day={day}
                isCurrentMonth={isCurrentMonth}
                isToday={isToday}
                isSunday={di === 0}
                isSaturday={di === 6}
                visibleEvents={visibleEvents}
                visibleTasks={visibleTasks}
                hiddenCount={hiddenCount}
                hasBorderRight={di < 6}
                onDayClick={onDayClick}
                onEventClick={onEventClick}
                onTaskClick={onTaskClick}
                onEventMove={onEventMove}
                onTaskMove={onTaskMove}
              />
            )
          })}
        </div>
      ))}
    </div>
  )
}

// ── WeekGrid ──────────────────────────────────────────────────────────────────

interface WeekGridProps {
  weekDays: Date[]
  events: CalendarEvent[]
  tasks: Task[]
  today: Date
  onDayClick: (day: Date) => void
  onEventClick: (event: CalendarEvent) => void
  onTaskClick: (task: Task) => void
  onEventMove?: (eventId: string, targetDay: Date, orig: EventDragPayload, slotDrop?: boolean) => void
  onTaskMove?:  OnTaskMove
}

function WeekGrid({ weekDays, events, tasks, today, onDayClick, onEventClick, onTaskClick, onEventMove, onTaskMove }: WeekGridProps) {
  const hours = Array.from({ length: 24 }, (_, h) => h)
  const [dragOverKey, setDragOverKey] = useState<string | null>(null)

  const timedEventsForDay = (day: Date): CalendarEvent[] =>
    getEventsForDay(events, day).filter((ev) => !!ev.start.dateTime)

  const allDayEventsForDay = (day: Date): CalendarEvent[] =>
    getEventsForDay(events, day).filter((ev) => !ev.start.dateTime)

  const handleCellDragOver = (e: React.DragEvent, key: string) => {
    if (Array.from(e.dataTransfer.types).some((t) => t === 'application/x-calendar-event' || t === 'application/x-calendar-task')) {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      setDragOverKey(key)
    }
  }
  const handleCellDrop = (e: React.DragEvent, day: Date, hour: number) => {
    e.preventDefault()
    setDragOverKey(null)
    const target = new Date(day); target.setHours(hour, 0, 0, 0)
    const evPayload = parseEventDrag(e)
    if (evPayload) { onEventMove?.(evPayload.eventId, target, evPayload, true); return }
    const tkPayload = parseTaskDrag(e)
    if (tkPayload) { onTaskMove?.(tkPayload.taskId, target, true) }
  }

  return (
    <div style={{
      backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-elevation-1)', overflow: 'hidden',
    }}>
      {/* 曜日ヘッダー */}
      <div style={{ display: 'grid', gridTemplateColumns: '44px repeat(7, 1fr)', borderBottom: '1px solid var(--color-border)' }}>
        <div />
        {weekDays.map((day, i) => {
          const isToday = isSameDay(day, today)
          const labelColor = i === 0 ? 'var(--color-destructive)' : i === 6 ? 'var(--color-primary)' : 'var(--color-foreground-secondary)'
          return (
            <div key={day.toISOString()} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              padding: 'var(--space-3) var(--space-2)',
              borderLeft: '1px solid var(--color-separator)',
            }}>
              <span style={{ fontSize: 'var(--text-caption-1)', fontWeight: 600, color: labelColor, marginBottom: 'var(--space-1)' }}>
                {WEEKDAY_LABELS[i]}
              </span>
              <span style={{
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                width: '32px', height: '32px', borderRadius: 'var(--radius-full)',
                fontSize: 'var(--text-callout)', fontWeight: isToday ? 700 : 500,
                color: isToday ? 'hsl(0, 0%, 100%)' : labelColor,
                backgroundColor: isToday ? 'var(--color-primary)' : 'transparent',
              }}>
                {day.getDate()}
              </span>
            </div>
          )
        })}
      </div>

      {/* 終日・タスク行 */}
      {weekDays.some((d) => allDayEventsForDay(d).length > 0 || getTasksForDay(tasks, d).filter(t => !isTimedTask(t)).length > 0) && (
        <div style={{ display: 'grid', gridTemplateColumns: '44px repeat(7, 1fr)', borderBottom: '1px solid var(--color-border)', backgroundColor: 'color-mix(in srgb, var(--color-success) 4%, transparent)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', padding: '4px var(--space-2)', fontSize: 'var(--text-caption-2)', color: 'var(--color-foreground-tertiary)', fontWeight: 500 }}>
            終日
          </div>
          {weekDays.map((day) => {
            const dayAllDay = allDayEventsForDay(day)
            const dayTasks  = getTasksForDay(tasks, day).filter(t => !isTimedTask(t))
            return (
              <div key={day.toISOString()} style={{ borderLeft: '1px solid var(--color-separator)', padding: '4px var(--space-1)', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                {dayAllDay.map((ev) => (
                  <EventChip key={ev.id} event={ev} enableDrag onClick={(e) => { e.stopPropagation(); onEventClick(ev) }} />
                ))}
                {dayTasks.map((t) => (
                  <TaskChip key={t.id} task={t} onClick={(e) => { e.stopPropagation(); onTaskClick(t) }} />
                ))}
              </div>
            )
          })}
        </div>
      )}

      {/* 時間軸グリッド */}
      <div style={{ position: 'relative', overflowY: 'auto', maxHeight: '600px' }}>
        {/* 背景: 時間ラベル + クリックセル */}
        <div>
          {hours.map((hour) => (
            <div key={hour} style={{ display: 'grid', gridTemplateColumns: '44px repeat(7, 1fr)', borderBottom: '1px solid var(--color-separator)', height: `${HOUR_HEIGHT}px` }}>
              <div style={{
                padding: '2px var(--space-2) 0 0', textAlign: 'right',
                fontSize: 'var(--text-caption-2)', color: 'var(--color-foreground-tertiary)', fontWeight: 400,
                flexShrink: 0,
              }}>
                {String(hour).padStart(2, '0')}:00
              </div>
              {weekDays.map((day) => {
                const isToday       = isSameDay(day, today)
                const isCurrentHour = isToday && new Date().getHours() === hour
                const cellKey       = `${day.toDateString()}-${hour}`
                const isDragOver    = dragOverKey === cellKey
                return (
                  <div key={day.toISOString()} role="button" tabIndex={0}
                    aria-label={`${day.getMonth() + 1}月${day.getDate()}日 ${hour}:00 に追加`}
                    onClick={() => { const d = new Date(day); d.setHours(hour, 0, 0, 0); onDayClick(d) }}
                    onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const d = new Date(day); d.setHours(hour, 0, 0, 0); onDayClick(d) } }}
                    onDragOver={(e) => handleCellDragOver(e, cellKey)}
                    onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOverKey(null) }}
                    onDrop={(e) => handleCellDrop(e, day, hour)}
                    style={{
                      borderLeft: '1px solid var(--color-separator)',
                      height: '100%',
                      backgroundColor: isDragOver
                        ? 'color-mix(in srgb, var(--color-primary) 10%, transparent)'
                        : isCurrentHour
                        ? 'color-mix(in srgb, var(--color-primary) 6%, transparent)'
                        : 'transparent',
                      outline: isDragOver ? '2px dashed color-mix(in srgb, var(--color-primary) 60%, transparent)' : 'none',
                      outlineOffset: '-2px',
                      cursor: 'pointer',
                      transition: 'background-color var(--duration-fast) var(--ease-apple)',
                    }}
                    onMouseEnter={(e) => { if (!isCurrentHour && !isDragOver) (e.currentTarget as HTMLDivElement).style.backgroundColor = 'color-mix(in srgb, var(--color-foreground) 3%, transparent)' }}
                    onMouseLeave={(e) => { (e.currentTarget as HTMLDivElement).style.backgroundColor = isCurrentHour ? 'color-mix(in srgb, var(--color-primary) 6%, transparent)' : 'transparent' }}
                  />
                )
              })}
            </div>
          ))}
        </div>
        {/* 帯状イベント・タスクオーバーレイ */}
        <div style={{
          position: 'absolute', top: 0, left: '44px', right: 0,
          height: `${24 * HOUR_HEIGHT}px`,
          display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)',
          pointerEvents: 'none',
        }}>
          {weekDays.map((day) => {
            const dayTimedEvents = timedEventsForDay(day)
            const dayTimedTasks  = getTasksForDay(tasks, day).filter(isTimedTask)
            return (
              <div key={day.toISOString()} style={{ position: 'relative', pointerEvents: 'none' }}>
                {dayTimedEvents.map((ev) => {
                  const start    = new Date(ev.start.dateTime!)
                  const end      = ev.end.dateTime ? new Date(ev.end.dateTime) : new Date(start.getTime() + 3600000)
                  const startMin = start.getHours() * 60 + start.getMinutes()
                  const endMin   = end.getHours() * 60 + end.getMinutes()
                  const top      = (startMin / 60) * HOUR_HEIGHT
                  const height   = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, HOUR_HEIGHT / 2)
                  return (
                    <div key={ev.id} style={{ position: 'absolute', left: '2px', right: '2px', top, height, pointerEvents: 'auto', zIndex: 1 }}>
                      <EventChip event={ev} showTime enableDrag band onClick={(e) => { e.stopPropagation(); onEventClick(ev) }} />
                    </div>
                  )
                })}
                {dayTimedTasks.map((t) => {
                  const d        = new Date(t.due_date!)
                  const startMin = d.getHours() * 60 + d.getMinutes()
                  const top      = (startMin / 60) * HOUR_HEIGHT
                  return (
                    <div key={t.id} style={{ position: 'absolute', left: '2px', right: '2px', top, height: HOUR_HEIGHT, pointerEvents: 'auto', zIndex: 1 }}>
                      <TaskChip task={t} band onClick={(e) => { e.stopPropagation(); onTaskClick(t) }} />
                    </div>
                  )
                })}
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ── DayView (日表示) ──────────────────────────────────────────────────────────

interface DayViewProps {
  currentDay: Date
  events: CalendarEvent[]
  tasks: Task[]
  today: Date
  onAddClick: (day: Date) => void
  onEventClick: (event: CalendarEvent) => void
  onTaskClick: (task: Task) => void
  onEventMove?: (eventId: string, targetDay: Date, orig: EventDragPayload, slotDrop?: boolean) => void
  onTaskMove?:  OnTaskMove
}

function DayView({ currentDay, events, tasks, today, onAddClick, onEventClick, onTaskClick, onEventMove, onTaskMove }: DayViewProps) {
  const allDayEvents = getEventsForDay(events, currentDay)
  const dayTasks     = getTasksForDay(tasks, currentDay)
  const isToday      = isSameDay(currentDay, today)
  const [dragOverHour, setDragOverHour] = useState<number | null>(null)

  const timedEvents = allDayEvents
    .filter((ev) => !!ev.start.dateTime)
    .sort((a, b) => new Date(a.start.dateTime!).getTime() - new Date(b.start.dateTime!).getTime())
  const allDayOnlyEvents = allDayEvents.filter((ev) => !ev.start.dateTime)

  const hours = Array.from({ length: 24 }, (_, h) => h)
  const handleHourDragOver = (e: React.DragEvent, hour: number) => {
    if (Array.from(e.dataTransfer.types).some((t) => t === 'application/x-calendar-event' || t === 'application/x-calendar-task')) {
      e.preventDefault()
      e.dataTransfer.dropEffect = 'move'
      setDragOverHour(hour)
    }
  }
  const handleHourDrop = (e: React.DragEvent, hour: number) => {
    e.preventDefault()
    setDragOverHour(null)
    const target = new Date(currentDay); target.setHours(hour, 0, 0, 0)
    const evPayload = parseEventDrag(e)
    if (evPayload) { onEventMove?.(evPayload.eventId, target, evPayload, true); return }
    const tkPayload = parseTaskDrag(e)
    if (tkPayload) { onTaskMove?.(tkPayload.taskId, target, true) }
  }

  return (
    <div style={{
      backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-elevation-1)', overflow: 'hidden',
    }}>
      {(dayTasks.filter(t => !isTimedTask(t)).length > 0 || allDayOnlyEvents.length > 0) && (
        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)',
          padding: 'var(--space-3) var(--space-4)',
          borderBottom: '1px solid var(--color-border)',
          backgroundColor: 'color-mix(in srgb, var(--color-success) 5%, transparent)',
        }}>
          <span style={{
            fontSize: 'var(--text-caption-1)', color: 'var(--color-foreground-tertiary)',
            fontWeight: 500, minWidth: '44px', paddingTop: '2px',
          }}>終日</span>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', flex: 1 }}>
            {allDayOnlyEvents.map((ev) => (
              <EventChip key={ev.id} event={ev} enableDrag onClick={(e) => { e.stopPropagation(); onEventClick(ev) }} />
            ))}
            {dayTasks.filter(t => !isTimedTask(t)).map((t) => (
              <TaskChip key={t.id} task={t} onClick={(e) => { e.stopPropagation(); onTaskClick(t) }} />
            ))}
          </div>
        </div>
      )}

      <div style={{ position: 'relative', overflowY: 'auto', maxHeight: '640px' }}>
        {/* 背景: 時間ラベル + クリックセル */}
        <div>
          {hours.map((hour) => {
            const isCurrentHour = isToday && new Date().getHours() === hour
            const isDragOver    = dragOverHour === hour
            return (
              <div
                key={hour}
                role="button" tabIndex={0}
                aria-label={`${hour}:00 に予定を追加`}
                onClick={() => { const d = new Date(currentDay); d.setHours(hour, 0, 0, 0); onAddClick(d) }}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); const d = new Date(currentDay); d.setHours(hour, 0, 0, 0); onAddClick(d) } }}
                onDragOver={(e) => handleHourDragOver(e, hour)}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDragOverHour(null) }}
                onDrop={(e) => handleHourDrop(e, hour)}
                style={{
                  display: 'grid', gridTemplateColumns: '60px 1fr',
                  height: `${HOUR_HEIGHT}px`,
                  borderBottom: '1px solid var(--color-separator)',
                  backgroundColor: isDragOver
                    ? 'color-mix(in srgb, var(--color-primary) 10%, transparent)'
                    : isCurrentHour
                    ? 'color-mix(in srgb, var(--color-primary) 6%, transparent)'
                    : 'transparent',
                  outline: isDragOver ? '2px dashed color-mix(in srgb, var(--color-primary) 60%, transparent)' : 'none',
                  outlineOffset: '-2px',
                  cursor: 'pointer',
                  transition: 'background-color var(--duration-fast) var(--ease-apple)',
                }}
                onMouseEnter={(e) => { if (!isCurrentHour && !isDragOver) (e.currentTarget as HTMLDivElement).style.backgroundColor = 'color-mix(in srgb, var(--color-foreground) 3%, transparent)' }}
                onMouseLeave={(e) => { if (!isCurrentHour) (e.currentTarget as HTMLDivElement).style.backgroundColor = 'transparent' }}
              >
                <span style={{
                  fontSize: 'var(--text-caption-1)', color: isCurrentHour ? 'var(--color-primary)' : 'var(--color-foreground-tertiary)',
                  fontWeight: isCurrentHour ? 700 : 400, paddingTop: '2px',
                  paddingLeft: 'var(--space-4)', paddingRight: 'var(--space-2)', flexShrink: 0,
                }}>
                  {String(hour).padStart(2, '0')}:00
                </span>
                <div />
              </div>
            )
          })}
        </div>
        {/* 帯状イベント・タスクオーバーレイ */}
        <div style={{
          position: 'absolute', top: 0, left: '60px', right: 0,
          height: `${24 * HOUR_HEIGHT}px`,
          pointerEvents: 'none',
        }}>
          {timedEvents.map((ev) => {
            const start    = new Date(ev.start.dateTime!)
            const end      = ev.end.dateTime ? new Date(ev.end.dateTime) : new Date(start.getTime() + 3600000)
            const startMin = start.getHours() * 60 + start.getMinutes()
            const endMin   = end.getHours() * 60 + end.getMinutes()
            const top      = (startMin / 60) * HOUR_HEIGHT
            const height   = Math.max(((endMin - startMin) / 60) * HOUR_HEIGHT, HOUR_HEIGHT / 2)
            return (
              <div key={ev.id} style={{ position: 'absolute', left: '2px', right: '2px', top, height, pointerEvents: 'auto', zIndex: 1 }}>
                <EventChip event={ev} showTime enableDrag band onClick={(e) => { e.stopPropagation(); onEventClick(ev) }} />
              </div>
            )
          })}
          {dayTasks.filter(isTimedTask).map((t) => {
            const d        = new Date(t.due_date!)
            const startMin = d.getHours() * 60 + d.getMinutes()
            const top      = (startMin / 60) * HOUR_HEIGHT
            return (
              <div key={t.id} style={{ position: 'absolute', left: '2px', right: '2px', top, height: HOUR_HEIGHT, pointerEvents: 'auto', zIndex: 1 }}>
                <TaskChip task={t} band onClick={(e) => { e.stopPropagation(); onTaskClick(t) }} />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// ── CalendarView (統合ビュー) ─────────────────────────────────────────────────

interface CalendarViewProps {
  viewMode: ViewMode
  days: Date[]
  weekDays: Date[]
  currentDay: Date
  currentMonth: Date
  events: CalendarEvent[]
  tasks: Task[]
  today: Date
  onDayClick: (day: Date) => void
  onEventClick: (event: CalendarEvent) => void
  onTaskClick: (task: Task) => void
  onEventMove?: (eventId: string, targetDay: Date, orig: EventDragPayload, slotDrop?: boolean) => void
  onTaskMove?:  OnTaskMove
}

export function CalendarView({
  viewMode, days, weekDays, currentDay, currentMonth,
  events, tasks, today, onDayClick, onEventClick, onTaskClick, onEventMove, onTaskMove,
}: CalendarViewProps) {
  if (viewMode === 'month') {
    return (
      <CalendarGrid
        days={days} currentMonth={currentMonth} events={events} tasks={tasks} today={today}
        onDayClick={onDayClick} onEventClick={onEventClick} onTaskClick={onTaskClick}
        onEventMove={onEventMove} onTaskMove={onTaskMove}
      />
    )
  }
  if (viewMode === 'week') {
    return (
      <WeekGrid
        weekDays={weekDays} events={events} tasks={tasks} today={today}
        onDayClick={onDayClick} onEventClick={onEventClick} onTaskClick={onTaskClick}
        onEventMove={onEventMove} onTaskMove={onTaskMove}
      />
    )
  }
  return (
    <DayView
      currentDay={currentDay} events={events} tasks={tasks} today={today}
      onAddClick={onDayClick} onEventClick={onEventClick} onTaskClick={onTaskClick}
      onEventMove={onEventMove} onTaskMove={onTaskMove}
    />
  )
}
