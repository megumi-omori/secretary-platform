'use client'

import React, { useEffect, useState, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { getTasksByUserId, createTask, updateTask, completeTask, deleteTask } from '@/lib/supabase/tasks'
import type { Task } from '@/types/database'
import { Button, Badge, Spinner, Modal, Tabs } from '@/components/ui'

// ── Icons ──────────────────────────────────────────────────────────────────────

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}
function CheckIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}
function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6" /><path d="M14 11v6" /><path d="M9 6V4h6v2" />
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
function CalendarIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}
function AlertIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  )
}
function CloseSmIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  )
}

// ── ヘルパー ──────────────────────────────────────────────────────────────────

const PRIORITY_LABEL: Record<string, string> = { high: '高', medium: '中', low: '低' }
const PRIORITY_VARIANT: Record<string, 'error' | 'warning' | 'default'> = {
  high: 'error', medium: 'warning', low: 'default',
}

function todayStr(): string {
  return new Date().toDateString()
}

function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false
  return new Date(dueDate) < new Date(todayStr())
}

function isDueToday(dueDate: string | null): boolean {
  if (!dueDate) return false
  return new Date(dueDate).toDateString() === todayStr()
}

function isDueSoon(dueDate: string | null): boolean {
  if (!dueDate) return false
  const d = new Date(dueDate)
  const today = new Date(todayStr())
  const diff = (d.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  return diff > 0 && diff <= 3
}

function formatDate(iso: string | null): string {
  if (!iso) return ''
  return new Date(iso).toLocaleDateString('ja-JP', { month: 'short', day: 'numeric' })
}

// ── アラートバナー ────────────────────────────────────────────────────────────

type AlertLevel = 'overdue' | 'today' | 'soon'

const ALERT_CONFIG: Record<AlertLevel, {
  label: string
  color: string
  bg: string
  border: string
}> = {
  overdue: {
    label: '期限切れ',
    color: 'var(--color-destructive)',
    bg: 'color-mix(in srgb, var(--color-destructive) 8%, transparent)',
    border: 'color-mix(in srgb, var(--color-destructive) 30%, transparent)',
  },
  today: {
    label: '本日期限',
    color: 'var(--color-warning)',
    bg: 'color-mix(in srgb, var(--color-warning) 8%, transparent)',
    border: 'color-mix(in srgb, var(--color-warning) 30%, transparent)',
  },
  soon: {
    label: '3日以内',
    color: 'color-mix(in srgb, var(--color-warning) 80%, var(--color-foreground))',
    bg: 'color-mix(in srgb, var(--color-warning) 6%, transparent)',
    border: 'color-mix(in srgb, var(--color-warning) 22%, transparent)',
  },
}

interface AlertBannerProps {
  tasks: Task[]
  dismissedLevels: Set<AlertLevel>
  onDismiss: (level: AlertLevel) => void
}

function AlertBanner({ tasks, dismissedLevels, onDismiss }: AlertBannerProps) {
  const pending = tasks.filter((t) => t.status === 'pending' && t.due_date)

  const allGroups: { level: AlertLevel; items: Task[] }[] = [
    { level: 'overdue', items: pending.filter((t) => isOverdue(t.due_date)) },
    { level: 'today',   items: pending.filter((t) => isDueToday(t.due_date)) },
    { level: 'soon',    items: pending.filter((t) => isDueSoon(t.due_date)) },
  ]
  const groups = allGroups.filter(({ level, items }) => items.length > 0 && !dismissedLevels.has(level))

  if (groups.length === 0) return null

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginBottom: 'var(--space-5)' }}>
      {groups.map(({ level, items }) => {
        const cfg = ALERT_CONFIG[level]
        return (
          <div
            key={level}
            role="alert"
            style={{
              display: 'flex',
              alignItems: 'flex-start',
              gap: 'var(--space-3)',
              padding: 'var(--space-3) var(--space-4)',
              backgroundColor: cfg.bg,
              border: `1px solid ${cfg.border}`,
              borderRadius: 'var(--radius-lg)',
            }}
          >
            {/* アイコン */}
            <span style={{ color: cfg.color, flexShrink: 0, marginTop: '1px' }}>
              <AlertIcon size={15} />
            </span>

            {/* 本文 */}
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{
                fontSize: 'var(--text-footnote)',
                fontWeight: 600,
                color: cfg.color,
                margin: '0 0 var(--space-1)',
              }}>
                {cfg.label}のタスクが {items.length} 件あります
              </p>
              <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexWrap: 'wrap', gap: 'var(--space-1)' }}>
                {items.map((t) => (
                  <li key={t.id}>
                    <a
                      href={`#task-${t.id}`}
                      style={{
                        fontSize: 'var(--text-caption-1)',
                        color: cfg.color,
                        textDecoration: 'underline',
                        textDecorationStyle: 'dotted',
                        textUnderlineOffset: '2px',
                      }}
                    >
                      {t.title}
                      {t.due_date && (
                        <span style={{ opacity: 0.75, marginLeft: '3px' }}>({formatDate(t.due_date)})</span>
                      )}
                    </a>
                    {items.indexOf(t) < items.length - 1 && (
                      <span style={{ color: cfg.color, opacity: 0.4, marginLeft: 'var(--space-1)' }}>·</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* 閉じるボタン */}
            <button
              type="button"
              aria-label={`${cfg.label}のアラートを閉じる`}
              onClick={() => onDismiss(level)}
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                width: '22px', height: '22px', flexShrink: 0,
                borderRadius: 'var(--radius-sm)',
                border: 'none',
                backgroundColor: 'transparent',
                color: cfg.color,
                cursor: 'pointer',
                opacity: 0.6,
              }}
              onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '1' }}
              onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.opacity = '0.6' }}
            >
              <CloseSmIcon />
            </button>
          </div>
        )
      })}
    </div>
  )
}

// ── ヘルパー関数 ──────────────────────────────────────────────────────────────

function toDTLocal(iso: string | null | undefined): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (isNaN(d.getTime())) return ''
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

// ── タスクフォーム（新規 / 編集共通） ────────────────────────────────────────

interface TaskFormProps {
  initial?: Partial<Task>
  onSubmit: (values: { title: string; description: string; priority: 'high' | 'medium' | 'low'; due_date: string }) => Promise<void>
  onCancel: () => void
  submitLabel: string
}

function TaskForm({ initial, onSubmit, onCancel, submitLabel }: TaskFormProps) {
  const [title, setTitle]       = useState(initial?.title ?? '')
  const [description, setDesc]  = useState(initial?.description ?? '')
  const [priority, setPriority] = useState<'high' | 'medium' | 'low'>(initial?.priority ?? 'medium')
  const [dueDate, setDueDate]   = useState(toDTLocal(initial?.due_date))
  const [saving, setSaving]     = useState(false)
  const [error, setError]       = useState<string | null>(null)

  async function handle(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!title.trim()) { setError('タイトルを入力してください。'); return }
    setSaving(true)
    setError(null)
    try {
      await onSubmit({ title: title.trim(), description: description.trim(), priority, due_date: dueDate ? new Date(dueDate).toISOString() : '' })
    } catch (err: unknown) {
      setError(`保存に失敗しました: ${err instanceof Error ? err.message : String(err)}`)
    } finally {
      setSaving(false)
    }
  }

  const inputStyle: React.CSSProperties = { width: '100%', boxSizing: 'border-box' }

  return (
    <form onSubmit={handle} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      <div>
        <label style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)', display: 'block', marginBottom: 'var(--space-1)' }}>
          タイトル <span style={{ color: 'var(--color-destructive)' }}>*</span>
        </label>
        <input
          className="input-apple"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="タスクのタイトルを入力"
          required
          style={inputStyle}
        />
      </div>

      <div>
        <label style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)', display: 'block', marginBottom: 'var(--space-1)' }}>
          説明（任意）
        </label>
        <textarea
          className="input-apple"
          value={description}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="タスクの詳細を入力"
          rows={3}
          style={{ ...inputStyle, resize: 'vertical' }}
        />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-3)' }}>
        <div>
          <label style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)', display: 'block', marginBottom: 'var(--space-1)' }}>
            優先度
          </label>
          <select
            className="input-apple"
            value={priority}
            onChange={(e) => setPriority(e.target.value as 'high' | 'medium' | 'low')}
            style={inputStyle}
          >
            <option value="high">高</option>
            <option value="medium">中</option>
            <option value="low">低</option>
          </select>
        </div>

        <div>
          <label style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)', display: 'block', marginBottom: 'var(--space-1)' }}>
            期限日時（任意）
          </label>
          <input
            type="datetime-local"
            className="input-apple"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            style={{ ...inputStyle, colorScheme: 'dark' }}
          />
        </div>
      </div>

      {error && (
        <p style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-destructive)', margin: 0 }}>
          {error}
        </p>
      )}

      <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end' }}>
        <Button type="button" variant="secondary" onClick={onCancel}>キャンセル</Button>
        <Button type="submit" variant="primary" loading={saving} disabled={saving}>
          {saving ? '保存中...' : submitLabel}
        </Button>
      </div>
    </form>
  )
}

// ── タスクカード ───────────────────────────────────────────────────────────────

interface TaskCardProps {
  task: Task
  onToggleComplete: (id: string, status: Task['status']) => void
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

function TaskCard({ task, onToggleComplete, onEdit, onDelete }: TaskCardProps) {
  const overdue = task.status === 'pending' && isOverdue(task.due_date)
  const isCompleted = task.status === 'completed'

  return (
    <li
      id={`task-${task.id}`}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        backgroundColor: 'var(--color-surface)',
        border: `1px solid ${overdue ? 'var(--color-destructive)' : 'var(--color-separator)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--space-4)',
        opacity: isCompleted ? 0.55 : 1,
        transition: 'opacity 0.2s, border-color 0.2s',
        scrollMarginTop: 'var(--space-4)',
      }}
    >
      {/* 完了トグルボタン */}
      <button
        type="button"
        onClick={() => onToggleComplete(task.id, task.status)}
        aria-label={isCompleted ? '未完了に戻す' : 'タスクを完了にする'}
        title={isCompleted ? '未完了に戻す' : 'タスクを完了にする'}
        style={{
          width: '22px', height: '22px', flexShrink: 0,
          borderRadius: 'var(--radius-sm)',
          border: `2px solid ${isCompleted ? 'var(--color-success)' : 'var(--color-separator)'}`,
          backgroundColor: isCompleted ? 'var(--color-success)' : 'transparent',
          color: '#fff', cursor: 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: 'border-color 0.15s, background-color 0.15s',
        }}
      >
        {isCompleted && <CheckIcon />}
      </button>

      {/* タスク情報 */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <p style={{
          fontSize: 'var(--text-body)', fontWeight: 500,
          color: 'var(--color-foreground)', margin: 0,
          textDecoration: task.status === 'completed' ? 'line-through' : 'none',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}>
          {task.title}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-1)', flexWrap: 'wrap' }}>
          {task.description && (
            <p style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-tertiary)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '260px' }}>
              {task.description}
            </p>
          )}
          {task.due_date && (
            <span style={{
              display: 'inline-flex', alignItems: 'center', gap: '3px',
              fontSize: 'var(--text-caption-1)',
              color: overdue ? 'var(--color-destructive)' : 'var(--color-foreground-tertiary)',
              fontWeight: overdue ? 600 : 400,
            }}>
              <CalendarIcon />
              {overdue ? '期限切れ · ' : ''}{formatDate(task.due_date)}
            </span>
          )}
        </div>
      </div>

      {/* 優先度バッジ */}
      {task.priority && (
        <Badge variant={PRIORITY_VARIANT[task.priority]}>
          {PRIORITY_LABEL[task.priority]}
        </Badge>
      )}

      {/* 編集ボタン */}
      {task.status === 'pending' && (
        <button
          type="button"
          onClick={() => onEdit(task)}
          aria-label="タスクを編集"
          style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: '28px', height: '28px', flexShrink: 0,
            borderRadius: 'var(--radius-md)', border: 'none',
            backgroundColor: 'transparent', cursor: 'pointer',
            color: 'var(--color-foreground-tertiary)',
          }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-primary)' }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-foreground-tertiary)' }}
        >
          <EditIcon />
        </button>
      )}

      {/* 削除ボタン */}
      <button
        type="button"
        onClick={() => onDelete(task.id)}
        aria-label="タスクを削除"
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          width: '28px', height: '28px', flexShrink: 0,
          borderRadius: 'var(--radius-md)', border: 'none',
          backgroundColor: 'transparent', cursor: 'pointer',
          color: 'var(--color-foreground-tertiary)',
        }}
        onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-destructive)' }}
        onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-foreground-tertiary)' }}
      >
        <TrashIcon />
      </button>
    </li>
  )
}

// ── メインページ ──────────────────────────────────────────────────────────────

type StatusFilter = 'all' | 'pending' | 'completed'
type PriorityFilter = 'all' | 'high' | 'medium' | 'low'

export default function TasksPage() {
  const supabase = useMemo(() => createClient(), [])

  const [userId, setUserId]       = useState<string | null>(null)
  const [tasks, setTasks]         = useState<Task[]>([])
  const [loading, setLoading]     = useState(true)
  const [authError, setAuthError] = useState<string | null>(null)

  // フィルター
  const [statusFilter, setStatusFilter]     = useState<StatusFilter>('all')
  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('all')

  // 新規作成モーダル
  const [showAddModal, setShowAddModal] = useState(false)

  // 編集モーダル
  const [editingTask, setEditingTask] = useState<Task | null>(null)

  // 閉じたアラートレベルを管理
  const [dismissedAlerts, setDismissedAlerts] = useState<Set<AlertLevel>>(new Set())
  function dismissAlert(level: AlertLevel) {
    setDismissedAlerts((prev) => new Set([...prev, level]))
  }

  // ── 1. 初期化 ──────────────────────────────────────────────────────────────
  useEffect(() => {
    async function init() {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) {
        setAuthError('ユーザー情報を取得できませんでした。再ログインしてください。')
        setLoading(false)
        return
      }
      setUserId(user.id)
      try {
        const data = await getTasksByUserId(supabase, user.id)
        setTasks(data)
      } catch (e) {
        console.error('[tasks] 取得エラー:', e)
      } finally {
        setLoading(false)
      }
    }
    init()
  }, [])

  // ── 2. タスク追加 ──────────────────────────────────────────────────────────
  async function handleAdd(values: { title: string; description: string; priority: 'high' | 'medium' | 'low'; due_date: string }) {
    if (!userId) throw new Error('ユーザーIDが取得できていません。')
    const newTask = await createTask(supabase, {
      user_id: userId,
      title: values.title,
      description: values.description || null,
      priority: values.priority,
      due_date: values.due_date || null,
      status: 'pending',
    })
    setTasks((prev) => [newTask, ...prev])
    setShowAddModal(false)
  }

  // ── 3. タスク編集 ──────────────────────────────────────────────────────────
  async function handleEdit(values: { title: string; description: string; priority: 'high' | 'medium' | 'low'; due_date: string }) {
    if (!editingTask) return
    const updated = await updateTask(supabase, editingTask.id, {
      title: values.title,
      description: values.description || null,
      priority: values.priority,
      due_date: values.due_date || null,
    })
    setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
    setEditingTask(null)
  }

  // ── 4. 完了トグル / 削除 ─────────────────────────────────────────────────
  async function handleToggleComplete(id: string, currentStatus: Task['status']) {
    try {
      const updated = currentStatus === 'pending'
        ? await completeTask(supabase, id)
        : await updateTask(supabase, id, { status: 'pending' })
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)))
    } catch (err) {
      console.error('[tasks] 完了トグルエラー:', err)
    }
  }

  async function handleDelete(id: string) {
    try {
      await deleteTask(supabase, id)
      setTasks((prev) => prev.filter((t) => t.id !== id))
    } catch (err) {
      console.error('[tasks] 削除エラー:', err)
    }
  }

  // ── フィルタリング ────────────────────────────────────────────────────────
  const filtered = useMemo(() => {
    return tasks.filter((t) => {
      if (statusFilter !== 'all' && t.status !== statusFilter) return false
      if (priorityFilter !== 'all' && t.priority !== priorityFilter) return false
      return true
    })
  }, [tasks, statusFilter, priorityFilter])

  const pendingCount   = tasks.filter((t) => t.status === 'pending').length
  const completedCount = tasks.filter((t) => t.status === 'completed').length
  const overdueCount   = tasks.filter((t) => t.status === 'pending' && isOverdue(t.due_date)).length

  const statusTabs = [
    { id: 'all',       label: 'すべて',   badge: tasks.length },
    { id: 'pending',   label: '未完了',   badge: pendingCount },
    { id: 'completed', label: '完了済み', badge: completedCount },
  ]

  // ── 描画 ──────────────────────────────────────────────────────────────────

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-24)' }}>
        <Spinner size="lg" aria-label="読み込み中" />
      </div>
    )
  }

  if (authError) {
    return (
      <div style={{ padding: 'var(--space-8)', color: 'var(--color-destructive)' }}>
        {authError}
      </div>
    )
  }

  return (
    <div style={{ padding: 'var(--space-8)', maxWidth: '800px', margin: '0 auto' }}>

      {/* ページヘッダー */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: 'var(--space-6)', gap: 'var(--space-4)' }}>
        <div>
          <h2 style={{ fontSize: 'var(--text-title-2)', fontWeight: 700, color: 'var(--color-foreground)', margin: 0 }}>
            タスク管理
          </h2>
          <p style={{ fontSize: 'var(--text-callout)', color: 'var(--color-foreground-secondary)', margin: 'var(--space-1) 0 0' }}>
            合計 {tasks.length} 件（未完了 {pendingCount} / 完了 {completedCount}）
            {overdueCount > 0 && (
              <span style={{ marginLeft: 'var(--space-2)', color: 'var(--color-destructive)', fontWeight: 600 }}>
                · 期限切れ {overdueCount} 件
              </span>
            )}
          </p>
        </div>
        <Button variant="primary" leftIcon={<PlusIcon />} onClick={() => setShowAddModal(true)}>
          タスクを追加
        </Button>
      </div>

      {/* アラートバナー */}
      <AlertBanner
        tasks={tasks}
        dismissedLevels={dismissedAlerts}
        onDismiss={dismissAlert}
      />

      {/* ステータスタブ */}
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <Tabs
          tabs={statusTabs}
          activeTab={statusFilter}
          onChange={(id) => setStatusFilter(id as StatusFilter)}
          aria-label="タスクのステータスフィルター"
        />
      </div>

      {/* 優先度フィルター */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-5)' }}>
        <span style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)' }}>優先度：</span>
        {(['all', 'high', 'medium', 'low'] as const).map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => setPriorityFilter(p)}
            style={{
              padding: 'var(--space-1) var(--space-3)',
              borderRadius: 'var(--radius-full)',
              border: '1px solid',
              borderColor: priorityFilter === p ? 'var(--color-primary)' : 'var(--color-separator)',
              backgroundColor: priorityFilter === p ? 'color-mix(in srgb, var(--color-primary) 12%, transparent)' : 'transparent',
              color: priorityFilter === p ? 'var(--color-primary)' : 'var(--color-foreground-secondary)',
              fontSize: 'var(--text-caption-1)',
              fontWeight: priorityFilter === p ? 600 : 400,
              cursor: 'pointer',
              transition: 'all 0.15s',
            }}
          >
            {p === 'all' ? 'すべて' : PRIORITY_LABEL[p]}
          </button>
        ))}
      </div>

      {/* タスク一覧 */}
      {filtered.length === 0 ? (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          padding: 'var(--space-16) var(--space-8)',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-2xl)',
          textAlign: 'center', gap: 'var(--space-3)',
        }}>
          <p style={{ fontSize: 'var(--text-body)', color: 'var(--color-foreground-tertiary)', margin: 0 }}>
            {tasks.length === 0
              ? '「タスクを追加」から最初のタスクを作成してください。'
              : 'このフィルターに一致するタスクはありません。'}
          </p>
        </div>
      ) : (
        <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
          {filtered.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onToggleComplete={handleToggleComplete}
              onEdit={setEditingTask}
              onDelete={handleDelete}
            />
          ))}
        </ul>
      )}

      {/* 新規作成モーダル */}
      <Modal isOpen={showAddModal} onClose={() => setShowAddModal(false)} title="新しいタスク" size="md">
        <TaskForm
          onSubmit={handleAdd}
          onCancel={() => setShowAddModal(false)}
          submitLabel="追加する"
        />
      </Modal>

      {/* 編集モーダル */}
      <Modal isOpen={!!editingTask} onClose={() => setEditingTask(null)} title="タスクを編集" size="md">
        {editingTask && (
          <TaskForm
            initial={editingTask}
            onSubmit={handleEdit}
            onCancel={() => setEditingTask(null)}
            submitLabel="保存する"
          />
        )}
      </Modal>
    </div>
  )
}
