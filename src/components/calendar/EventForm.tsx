'use client'

import React, { useState, useEffect, useCallback } from 'react'
import { Button, Modal } from '@/components/ui'
import type { CalendarEvent, EventFormData, TaskFormData, EntryType } from './types'
import { toLocalDateTimeString } from './types'

// ── Icons ──────────────────────────────────────────────────────────────────────

function CalendarSmIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function CheckCircleSmIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}

// ── Shared input styles ───────────────────────────────────────────────────────

const inputStyle: React.CSSProperties = {
  width: '100%', boxSizing: 'border-box',
  backgroundColor: 'var(--color-surface-elevated)', color: 'var(--color-foreground)',
  fontSize: 'var(--text-body)', padding: 'var(--space-3) var(--space-4)',
  border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)',
  outline: 'none', fontFamily: 'inherit',
  transition: 'border-color var(--duration-fast) var(--ease-apple), box-shadow var(--duration-fast) var(--ease-apple)',
}
const labelStyle: React.CSSProperties = {
  display: 'block', fontSize: 'var(--text-footnote)', fontWeight: 600,
  color: 'var(--color-foreground-secondary)', marginBottom: 'var(--space-2)',
}
const fieldStyle: React.CSSProperties = { display: 'flex', flexDirection: 'column' }
const errorStyle: React.CSSProperties = { fontSize: 'var(--text-caption-1)', color: 'var(--color-destructive)', marginTop: 'var(--space-1)' }

function focusInput(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>, hasError: boolean) {
  e.currentTarget.style.borderColor = hasError ? 'var(--color-destructive)' : 'var(--color-primary)'
  e.currentTarget.style.boxShadow = hasError ? '0 0 0 3px color-mix(in srgb, var(--color-destructive) 25%, transparent)' : 'var(--shadow-focus)'
}
function blurInput(e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>, hasError: boolean) {
  e.currentTarget.style.borderColor = hasError ? 'var(--color-destructive)' : 'var(--color-border)'
  e.currentTarget.style.boxShadow = 'none'
}

const REMINDER_OPTIONS: { value: number | null; label: string }[] = [
  { value: null,  label: 'なし' },
  { value: 10,    label: '10分前' },
  { value: 30,    label: '30分前' },
  { value: 60,    label: '1時間前' },
  { value: 1440,  label: '1日前' },
]

// ── EventForm ─────────────────────────────────────────────────────────────────

interface EventFormProps {
  isOpen: boolean
  onClose: () => void
  editingEvent: CalendarEvent | null
  initialDate: Date | null
  onSubmitEvent: (data: EventFormData) => Promise<void>
  onSubmitTask: (data: TaskFormData) => Promise<void>
  isSaving: boolean
}

export function EventForm({
  isOpen, onClose, editingEvent, initialDate,
  onSubmitEvent, onSubmitTask, isSaving,
}: EventFormProps) {
  const [entryType, setEntryType] = useState<EntryType>('event')

  // Event fields
  const [summary, setSummary]             = useState('')
  const [description, setDescription]     = useState('')
  const [location, setLocation]           = useState('')
  const [startDateTime, setStartDateTime] = useState('')
  const [endDateTime, setEndDateTime]     = useState('')
  const [reminderMinutes, setReminderMinutes] = useState<number | null>(null)

  // Task fields
  const [taskTitle, setTaskTitle]       = useState('')
  const [taskDesc, setTaskDesc]         = useState('')
  const [taskPriority, setTaskPriority] = useState<'high' | 'medium' | 'low'>('medium')
  const [taskDueDate, setTaskDueDate]   = useState('')

  const [errors, setErrors]       = useState<Record<string, string>>({})
  const [formError, setFormError] = useState<string | null>(null)

  const defaultStart = useCallback((): string => {
    if (editingEvent?.start.dateTime) return toLocalDateTimeString(new Date(editingEvent.start.dateTime))
    if (initialDate) { const d = new Date(initialDate); d.setHours(9, 0, 0, 0); return toLocalDateTimeString(d) }
    const now = new Date(); now.setMinutes(0, 0, 0); now.setHours(now.getHours() + 1); return toLocalDateTimeString(now)
  }, [editingEvent, initialDate])

  const defaultEnd = useCallback((): string => {
    if (editingEvent?.end.dateTime) return toLocalDateTimeString(new Date(editingEvent.end.dateTime))
    if (initialDate) { const d = new Date(initialDate); d.setHours(10, 0, 0, 0); return toLocalDateTimeString(d) }
    const now = new Date(); now.setMinutes(0, 0, 0); now.setHours(now.getHours() + 2); return toLocalDateTimeString(now)
  }, [editingEvent, initialDate])

  useEffect(() => {
    if (isOpen) {
      setEntryType('event')
      setErrors({})
      setFormError(null)
      setSummary(editingEvent?.summary ?? '')
      setDescription(editingEvent?.description ?? '')
      setLocation(editingEvent?.location ?? '')
      setStartDateTime(defaultStart())
      setEndDateTime(defaultEnd())
      const existingMinutes = editingEvent?.reminders?.overrides?.[0]?.minutes ?? null
      setReminderMinutes(existingMinutes)
      setTaskTitle('')
      setTaskDesc('')
      setTaskPriority('medium')
      const initDatetime = initialDate ? new Date(initialDate) : new Date()
      initDatetime.setHours(9, 0, 0, 0)
      setTaskDueDate(toLocalDateTimeString(initDatetime))
    }
  }, [isOpen, editingEvent, initialDate, defaultStart, defaultEnd])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setFormError(null)
    const newErrors: Record<string, string> = {}

    if (entryType === 'event') {
      if (!summary.trim()) newErrors.summary = 'タイトルは必須です'
      if (startDateTime && endDateTime && endDateTime <= startDateTime) newErrors.time = '終了日時は開始日時より後にしてください'
      setErrors(newErrors)
      if (Object.keys(newErrors).length > 0) return
    } else {
      if (!taskTitle.trim()) newErrors.taskTitle = 'タイトルは必須です'
      setErrors(newErrors)
      if (Object.keys(newErrors).length > 0) return
    }

    try {
      if (entryType === 'event') {
        await onSubmitEvent({ summary, description, location, startDateTime, endDateTime, reminderMinutes })
      } else {
        await onSubmitTask({ title: taskTitle, description: taskDesc, priority: taskPriority, dueDate: taskDueDate ? new Date(taskDueDate).toISOString() : '' })
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : '保存に失敗しました。')
    }
  }

  const modalTitle = editingEvent ? '予定を編集' : entryType === 'event' ? '予定を追加' : 'タスクを追加'

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={modalTitle} size="sm">
      {/* タブ（新規作成時のみ） */}
      {!editingEvent && (
        <div style={{
          display: 'flex',
          borderBottom: '1px solid var(--color-border)',
          marginBottom: 'var(--space-5)',
          marginTop: 'calc(-1 * var(--space-2))',
        }}>
          {([
            { type: 'event' as const, label: '予定', icon: <CalendarSmIcon />, color: 'var(--color-primary)' },
            { type: 'task'  as const, label: 'タスク', icon: <CheckCircleSmIcon />, color: 'var(--color-success)' },
          ]).map(({ type, label, icon, color }) => (
            <button key={type} type="button"
              onClick={() => { setEntryType(type); setErrors({}) }}
              style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
                gap: 'var(--space-2)', padding: 'var(--space-3) var(--space-4)',
                backgroundColor: entryType === type ? `color-mix(in srgb, ${color} 8%, transparent)` : 'transparent',
                borderWidth: 0, borderBottomWidth: '2px', borderBottomStyle: 'solid',
                borderBottomColor: entryType === type ? color : 'transparent',
                cursor: 'pointer',
                color: entryType === type ? color : 'var(--color-foreground-secondary)',
                fontWeight: entryType === type ? 600 : 400,
                fontSize: 'var(--text-subheadline)',
                transition: 'all var(--duration-fast) var(--ease-apple)',
              }}>
              {icon} {label}
            </button>
          ))}
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {entryType === 'event' ? (
            <>
              {/* タイトル */}
              <div style={fieldStyle}>
                <label htmlFor="ev-summary" style={labelStyle}>
                  タイトル <span style={{ color: 'var(--color-destructive)' }}>*</span>
                </label>
                <input id="ev-summary" type="text" value={summary} onChange={(e) => setSummary(e.target.value)}
                  placeholder="予定のタイトルを入力" required
                  style={{ ...inputStyle, borderColor: errors.summary ? 'var(--color-destructive)' : 'var(--color-border)' }}
                  onFocus={(e) => focusInput(e, !!errors.summary)} onBlur={(e) => blurInput(e, !!errors.summary)} />
                {errors.summary && <span style={errorStyle} role="alert">{errors.summary}</span>}
              </div>

              {/* 場所 */}
              <div style={fieldStyle}>
                <label htmlFor="ev-location" style={labelStyle}>場所</label>
                <input id="ev-location" type="text" value={location} onChange={(e) => setLocation(e.target.value)}
                  placeholder="場所を入力（任意）"
                  style={{ ...inputStyle, borderColor: 'var(--color-border)' }}
                  onFocus={(e) => focusInput(e, false)} onBlur={(e) => blurInput(e, false)} />
              </div>

              {/* 開始・終了日時 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
                <div style={fieldStyle}>
                  <label htmlFor="ev-start" style={labelStyle}>開始日時</label>
                  <input id="ev-start" type="datetime-local" value={startDateTime} onChange={(e) => setStartDateTime(e.target.value)}
                    style={{ ...inputStyle, colorScheme: 'dark', borderColor: errors.time ? 'var(--color-destructive)' : 'var(--color-border)' }}
                    onFocus={(e) => focusInput(e, !!errors.time)} onBlur={(e) => blurInput(e, !!errors.time)} />
                </div>
                <div style={fieldStyle}>
                  <label htmlFor="ev-end" style={labelStyle}>終了日時</label>
                  <input id="ev-end" type="datetime-local" value={endDateTime} onChange={(e) => setEndDateTime(e.target.value)}
                    style={{ ...inputStyle, colorScheme: 'dark', borderColor: errors.time ? 'var(--color-destructive)' : 'var(--color-border)' }}
                    onFocus={(e) => focusInput(e, !!errors.time)} onBlur={(e) => blurInput(e, !!errors.time)} />
                </div>
              </div>
              {errors.time && <span style={errorStyle} role="alert">{errors.time}</span>}

              {/* リマインダー */}
              <div style={fieldStyle}>
                <label htmlFor="ev-reminder" style={labelStyle}>リマインダー</label>
                <select id="ev-reminder"
                  value={reminderMinutes === null ? '' : String(reminderMinutes)}
                  onChange={(e) => setReminderMinutes(e.target.value === '' ? null : Number(e.target.value))}
                  style={{ ...inputStyle, cursor: 'pointer' }}
                  onFocus={(e) => focusInput(e, false)} onBlur={(e) => blurInput(e, false)}>
                  {REMINDER_OPTIONS.map((opt) => (
                    <option key={opt.label} value={opt.value === null ? '' : String(opt.value)}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* 説明 */}
              <div style={fieldStyle}>
                <label htmlFor="ev-description" style={labelStyle}>説明</label>
                <textarea id="ev-description" value={description} onChange={(e) => setDescription(e.target.value)}
                  placeholder="詳細を入力（任意）" rows={3}
                  style={{ ...inputStyle, resize: 'vertical', minHeight: '80px', lineHeight: 'var(--leading-body)' }}
                  onFocus={(e) => focusInput(e, false)} onBlur={(e) => blurInput(e, false)} />
              </div>
            </>
          ) : (
            <>
              {/* タスクタイトル */}
              <div style={fieldStyle}>
                <label htmlFor="task-title" style={labelStyle}>
                  タイトル <span style={{ color: 'var(--color-destructive)' }}>*</span>
                </label>
                <input id="task-title" type="text" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)}
                  placeholder="タスクのタイトルを入力" required
                  style={{ ...inputStyle, borderColor: errors.taskTitle ? 'var(--color-destructive)' : 'var(--color-border)' }}
                  onFocus={(e) => focusInput(e, !!errors.taskTitle)} onBlur={(e) => blurInput(e, !!errors.taskTitle)} />
                {errors.taskTitle && <span style={errorStyle} role="alert">{errors.taskTitle}</span>}
              </div>

              {/* 優先度・期限 */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
                <div style={fieldStyle}>
                  <label htmlFor="task-priority" style={labelStyle}>優先度</label>
                  <select id="task-priority" value={taskPriority}
                    onChange={(e) => setTaskPriority(e.target.value as 'high' | 'medium' | 'low')}
                    style={{ ...inputStyle, cursor: 'pointer' }}
                    onFocus={(e) => focusInput(e, false)} onBlur={(e) => blurInput(e, false)}>
                    <option value="high">高</option>
                    <option value="medium">中</option>
                    <option value="low">低</option>
                  </select>
                </div>
                <div style={fieldStyle}>
                  <label htmlFor="task-due" style={labelStyle}>期限日時</label>
                  <input id="task-due" type="datetime-local" value={taskDueDate} onChange={(e) => setTaskDueDate(e.target.value)}
                    style={{ ...inputStyle, colorScheme: 'dark' }}
                    onFocus={(e) => focusInput(e, false)} onBlur={(e) => blurInput(e, false)} />
                </div>
              </div>

              {/* 説明 */}
              <div style={fieldStyle}>
                <label htmlFor="task-desc" style={labelStyle}>説明</label>
                <textarea id="task-desc" value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)}
                  placeholder="詳細を入力（任意）" rows={3}
                  style={{ ...inputStyle, resize: 'vertical', minHeight: '80px', lineHeight: 'var(--leading-body)' }}
                  onFocus={(e) => focusInput(e, false)} onBlur={(e) => blurInput(e, false)} />
              </div>

              <div style={{
                padding: 'var(--space-3)', borderRadius: 'var(--radius-lg)',
                backgroundColor: 'color-mix(in srgb, var(--color-success) 8%, transparent)',
                border: '1px solid color-mix(in srgb, var(--color-success) 20%, transparent)',
                fontSize: 'var(--text-footnote)', color: 'var(--color-success)',
              }}>
                タスクはタスク管理画面にも自動で追加されます
              </div>
            </>
          )}

          {formError && (
            <div style={{
              padding: 'var(--space-3)', borderRadius: 'var(--radius-lg)',
              backgroundColor: 'color-mix(in srgb, var(--color-destructive) 10%, transparent)',
              border: '1px solid color-mix(in srgb, var(--color-destructive) 30%, transparent)',
              fontSize: 'var(--text-footnote)', color: 'var(--color-destructive)',
            }}>
              {formError}
            </div>
          )}

          <div style={{ display: 'flex', gap: 'var(--space-3)', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-separator)' }}>
            <Button type="button" variant="secondary" onClick={onClose} style={{ flex: 1 }}>キャンセル</Button>
            <Button type="submit" variant="primary" loading={isSaving} style={{ flex: 1 }}>
              {editingEvent ? '保存する' : entryType === 'event' ? '予定を追加' : 'タスクを追加'}
            </Button>
          </div>
        </div>
      </form>
    </Modal>
  )
}
