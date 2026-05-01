'use client'

import React, { useState } from 'react'
import ReactDOM from 'react-dom'
import Link from 'next/link'
import { Button, Modal } from '@/components/ui'
import type { CalendarEvent, Task } from './types'
import { formatEventTime, parseDateLocal, PRIORITY_LABEL } from './types'

// ── Icons ──────────────────────────────────────────────────────────────────────

function CalendarSmIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function CheckCircleSmIcon() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}

function ClockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

function MapPinIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}

function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" /><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  )
}

function ExternalLinkIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" /><line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  )
}

// ── Hover preview cards (portal-based to escape overflow:hidden) ───────────────

const previewCardStyle: React.CSSProperties = {
  position: 'fixed',
  zIndex: 9999,
  width: '220px',
  backgroundColor: 'var(--color-surface)',
  border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-xl)',
  boxShadow: 'var(--shadow-elevation-3)',
  padding: 'var(--space-3)',
  pointerEvents: 'none',
  transform: 'translateY(-100%)',
}

function EventPreview({ event, x, y }: { event: CalendarEvent; x: number; y: number }) {
  const isAllDay  = !event.start.dateTime
  const startTime = isAllDay ? '終日' : formatEventTime(event.start.dateTime)
  const endTime   = !isAllDay && event.end.dateTime ? ` 〜 ${formatEventTime(event.end.dateTime)}` : ''

  return ReactDOM.createPortal(
    <div style={{ ...previewCardStyle, left: x + 14, top: y - 8 }}>
      <p style={{ fontWeight: 600, fontSize: 'var(--text-footnote)', color: 'var(--color-primary)', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {event.summary}
      </p>
      <p style={{ fontSize: 'var(--text-caption-1)', color: 'var(--color-foreground-secondary)', margin: '0 0 2px' }}>
        {startTime}{endTime}
      </p>
      {event.location && (
        <p style={{ fontSize: 'var(--text-caption-1)', color: 'var(--color-foreground-secondary)', margin: '2px 0 0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {event.location}
        </p>
      )}
      {event.description && (
        <p style={{ fontSize: 'var(--text-caption-1)', color: 'var(--color-foreground-tertiary)', margin: '4px 0 0', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' } as React.CSSProperties}>
          {event.description}
        </p>
      )}
    </div>,
    document.body,
  )
}

const priorityColorMap: Record<string, string> = {
  high: 'var(--color-destructive)', medium: 'var(--color-warning)', low: 'var(--color-foreground-secondary)',
}

function TaskPreview({ task, x, y }: { task: Task; x: number; y: number }) {
  return ReactDOM.createPortal(
    <div style={{ ...previewCardStyle, left: x + 14, top: y - 8 }}>
      <p style={{ fontWeight: 600, fontSize: 'var(--text-footnote)', color: 'var(--color-success)', margin: '0 0 4px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {task.title}
      </p>
      {task.due_date && (
        <p style={{ fontSize: 'var(--text-caption-1)', color: 'var(--color-foreground-secondary)', margin: '0 0 2px' }}>
          期限: {parseDateLocal(task.due_date).toLocaleDateString('ja-JP', { month: 'long', day: 'numeric', weekday: 'short' })}
        </p>
      )}
      {task.priority && (
        <p style={{ fontSize: 'var(--text-caption-1)', color: priorityColorMap[task.priority] ?? 'var(--color-foreground-secondary)', margin: '2px 0 0', fontWeight: 600 }}>
          優先度: {PRIORITY_LABEL[task.priority]}
        </p>
      )}
      {task.description && (
        <p style={{ fontSize: 'var(--text-caption-1)', color: 'var(--color-foreground-tertiary)', margin: '4px 0 0', overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' } as React.CSSProperties}>
          {task.description}
        </p>
      )}
    </div>,
    document.body,
  )
}

// ── EventChip ─────────────────────────────────────────────────────────────────

interface EventChipProps {
  event: CalendarEvent
  onClick: (e: React.MouseEvent) => void
  showTime?: boolean
  enableDrag?: boolean
  band?: boolean
}

export function EventChip({ event, onClick, showTime = false, enableDrag = false, band = false }: EventChipProps) {
  const [hovered, setHovered]     = useState(false)
  const [tipPos, setTipPos]       = useState({ x: 0, y: 0 })
  const [dragging, setDragging]   = useState(false)

  const handleDragStart = (e: React.DragEvent) => {
    setDragging(true)
    setHovered(false)
    e.dataTransfer.setData('application/x-calendar-event', JSON.stringify({
      eventId:   event.id,
      startDT:   event.start.dateTime,
      endDT:     event.end.dateTime,
      startDate: event.start.date,
    }))
    e.dataTransfer.effectAllowed = 'move'
    e.stopPropagation()
  }

  const handleDragEnd = () => {
    // small delay so the dragend-triggered click doesn't fire onClick
    setTimeout(() => setDragging(false), 100)
    setHovered(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => { if (!dragging) onClick(e) }}
        draggable={enableDrag}
        onDragStart={enableDrag ? handleDragStart : undefined}
        onDragEnd={enableDrag ? handleDragEnd : undefined}
        onMouseEnter={(e) => { if (!dragging) { setHovered(true); setTipPos({ x: e.clientX, y: e.clientY }) } }}
        onMouseLeave={() => setHovered(false)}
        title={event.summary}
        style={{
          display: 'flex', alignItems: band ? 'flex-start' : 'center', gap: '3px',
          width: '100%', height: band ? '100%' : undefined, textAlign: 'left',
          padding: '2px var(--space-1)',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: hovered
            ? 'color-mix(in srgb, var(--color-primary) 30%, transparent)'
            : 'color-mix(in srgb, var(--color-primary) 18%, transparent)',
          border: `1px solid color-mix(in srgb, var(--color-primary) ${hovered ? '50' : '30'}%, transparent)`,
          cursor: enableDrag ? 'grab' : 'pointer',
          fontSize: 'var(--text-caption-1)',
          color: 'var(--color-primary)',
          fontWeight: 500,
          overflow: 'hidden',
          userSelect: 'none',
          transition: 'all var(--duration-fast) var(--ease-apple)',
        }}
      >
        <span style={{ flexShrink: 0, pointerEvents: 'none' }}><CalendarSmIcon /></span>
        {showTime && (
          <span style={{ flexShrink: 0, opacity: 0.8, pointerEvents: 'none' }}>{formatEventTime(event.start.dateTime)}</span>
        )}
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', pointerEvents: 'none' }}>{event.summary}</span>
      </button>
      {hovered && typeof document !== 'undefined' && (
        <EventPreview event={event} x={tipPos.x} y={tipPos.y} />
      )}
    </>
  )
}

// ── TaskChip ─────────────────────────────────────────────────────────────────

interface TaskChipProps {
  task: Task
  onClick: (e: React.MouseEvent) => void
  band?: boolean
}

export function TaskChip({ task, onClick, band = false }: TaskChipProps) {
  const [hovered, setHovered]   = useState(false)
  const [tipPos, setTipPos]     = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)

  const handleDragStart = (e: React.DragEvent) => {
    setDragging(true)
    setHovered(false)
    e.dataTransfer.setData('application/x-calendar-task', JSON.stringify({
      taskId:  task.id,
      dueDate: task.due_date,
    }))
    e.dataTransfer.effectAllowed = 'move'
    e.stopPropagation()
  }

  const handleDragEnd = () => {
    setTimeout(() => setDragging(false), 100)
    setHovered(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={(e) => { if (!dragging) onClick(e) }}
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onMouseEnter={(e) => { if (!dragging) { setHovered(true); setTipPos({ x: e.clientX, y: e.clientY }) } }}
        onMouseLeave={() => setHovered(false)}
        title={task.title}
        style={{
          display: 'flex', alignItems: band ? 'flex-start' : 'center', gap: '3px',
          width: '100%', height: band ? '100%' : undefined, textAlign: 'left',
          padding: '2px var(--space-1)',
          borderRadius: 'var(--radius-sm)',
          backgroundColor: hovered
            ? 'color-mix(in srgb, var(--color-success) 30%, transparent)'
            : 'color-mix(in srgb, var(--color-success) 18%, transparent)',
          border: `1px solid color-mix(in srgb, var(--color-success) ${hovered ? '50' : '30'}%, transparent)`,
          cursor: 'grab',
          fontSize: 'var(--text-caption-1)',
          color: 'var(--color-success)',
          fontWeight: 500,
          overflow: 'hidden',
          userSelect: 'none',
          transition: 'all var(--duration-fast) var(--ease-apple)',
        }}
      >
        <span style={{ flexShrink: 0, pointerEvents: 'none' }}><CheckCircleSmIcon /></span>
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', pointerEvents: 'none' }}>{task.title}</span>
      </button>
      {hovered && typeof document !== 'undefined' && (
        <TaskPreview task={task} x={tipPos.x} y={tipPos.y} />
      )}
    </>
  )
}

// ── EventDetailModal ──────────────────────────────────────────────────────────

interface EventDetailModalProps {
  event: CalendarEvent | null
  isOpen: boolean
  onClose: () => void
  onEdit: (event: CalendarEvent) => void
  onDelete: (eventId: string) => void
  isDeleting: boolean
}

export function EventDetailModal({ event, isOpen, onClose, onEdit, onDelete, isDeleting }: EventDetailModalProps) {
  if (!event) return null
  const isAllDay   = !event.start.dateTime
  const startDate  = event.start.dateTime
    ? new Date(event.start.dateTime)
    : event.start.date
      ? parseDateLocal(event.start.date)
      : null
  const dateLabel  = startDate
    ? startDate.toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' })
    : ''

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={event.summary} size="sm">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)',
          padding: 'var(--space-1) var(--space-3)',
          backgroundColor: 'color-mix(in srgb, var(--color-primary) 15%, transparent)',
          borderRadius: 'var(--radius-full)', alignSelf: 'flex-start',
        }}>
          <CalendarSmIcon />
          <span style={{ fontSize: 'var(--text-caption-1)', color: 'var(--color-primary)', fontWeight: 600 }}>予定</span>
        </div>

        <div style={{
          display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)',
          padding: 'var(--space-3)',
          backgroundColor: 'var(--color-surface-elevated)', borderRadius: 'var(--radius-lg)',
        }}>
          <span style={{ color: 'var(--color-foreground-secondary)', flexShrink: 0, marginTop: '1px' }}><ClockIcon /></span>
          <div>
            <p style={{ fontSize: 'var(--text-subheadline)', color: 'var(--color-foreground)', fontWeight: 500, margin: 0 }}>{dateLabel}</p>
            <p style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)', margin: 'var(--space-1) 0 0' }}>
              {isAllDay ? '終日' : `${formatEventTime(event.start.dateTime)} 〜 ${formatEventTime(event.end.dateTime)}`}
            </p>
          </div>
        </div>

        {event.location && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
            <span style={{ color: 'var(--color-foreground-secondary)', flexShrink: 0 }}><MapPinIcon /></span>
            <span style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground)' }}>{event.location}</span>
          </div>
        )}

        {event.description && (
          <div>
            <p style={{ fontSize: 'var(--text-caption-1)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--color-foreground-secondary)', margin: '0 0 var(--space-2)' }}>詳細</p>
            <p style={{ fontSize: 'var(--text-body)', color: 'var(--color-foreground)', lineHeight: 'var(--leading-body)', margin: 0, whiteSpace: 'pre-wrap' }}>{event.description}</p>
          </div>
        )}

        <div style={{ display: 'flex', gap: 'var(--space-2)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-separator)' }}>
          <Button variant="secondary" size="sm" leftIcon={<EditIcon />} onClick={() => onEdit(event)} style={{ flex: 1 }}>編集</Button>
          <Button variant="destructive" size="sm" leftIcon={isDeleting ? undefined : <TrashIcon />} loading={isDeleting} onClick={() => onDelete(event.id)} style={{ flex: 1 }}>削除</Button>
        </div>
      </div>
    </Modal>
  )
}

// ── TaskDetailModal ───────────────────────────────────────────────────────────

interface TaskDetailModalProps {
  task: Task | null
  isOpen: boolean
  onClose: () => void
}

export function TaskDetailModal({ task, isOpen, onClose }: TaskDetailModalProps) {
  if (!task) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={task.title} size="sm">
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)',
          padding: 'var(--space-1) var(--space-3)',
          backgroundColor: 'color-mix(in srgb, var(--color-success) 15%, transparent)',
          borderRadius: 'var(--radius-full)', alignSelf: 'flex-start',
        }}>
          <CheckCircleSmIcon />
          <span style={{ fontSize: 'var(--text-caption-1)', color: 'var(--color-success)', fontWeight: 600 }}>タスク</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', padding: 'var(--space-3)', backgroundColor: 'var(--color-surface-elevated)', borderRadius: 'var(--radius-lg)' }}>
          {task.priority && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <span style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)', minWidth: '48px' }}>優先度</span>
              <span style={{ fontSize: 'var(--text-footnote)', fontWeight: 600, color: priorityColorMap[task.priority] ?? 'var(--color-foreground-secondary)' }}>
                {PRIORITY_LABEL[task.priority]} 優先
              </span>
            </div>
          )}
          {task.due_date && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
              <span style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)', minWidth: '48px' }}>期限</span>
              <span style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground)' }}>
                {parseDateLocal(task.due_date).toLocaleDateString('ja-JP', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'short' })}
              </span>
            </div>
          )}
        </div>

        {task.description && (
          <p style={{ fontSize: 'var(--text-body)', color: 'var(--color-foreground)', lineHeight: 'var(--leading-body)', margin: 0, whiteSpace: 'pre-wrap' }}>{task.description}</p>
        )}

        <div style={{ paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-separator)' }}>
          <Link href="/dashboard/tasks" onClick={onClose} style={{ textDecoration: 'none' }}>
            <button type="button" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2)',
              width: '100%', padding: 'var(--space-3)',
              borderRadius: 'var(--radius-lg)',
              border: '1px solid var(--color-border)',
              backgroundColor: 'var(--color-surface-elevated)',
              color: 'var(--color-primary)',
              fontSize: 'var(--text-subheadline)', fontWeight: 500,
              cursor: 'pointer',
            }}>
              タスク管理で確認・編集 <ExternalLinkIcon />
            </button>
          </Link>
        </div>
      </div>
    </Modal>
  )
}
