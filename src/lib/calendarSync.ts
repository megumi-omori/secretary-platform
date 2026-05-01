import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database, Task, TaskInsert } from '@/types/database'
import { listEvents, updateEvent, getGoogleAccessToken, type CalendarEvent } from '@/lib/google-calendar'

type TypedClient = SupabaseClient<Database>

// ── SyncResult ────────────────────────────────────────────────────────────────

export interface SyncSummary {
  eventsCount: number
  tasksCount: number
  pendingTasksCount: number
  overdueTasksCount: number
  conflictsResolved: number
}

export interface SyncResult {
  events: CalendarEvent[]
  tasks: Task[]
  syncedAt: string
  summary: SyncSummary
  googleTaskIds: string[]  // Google Calendar 上に既に存在するタスクの task_id リスト
}

// ── mapTasksToEvents ──────────────────────────────────────────────────────────
// タスクの due_date を Google Calendar イベント形式に変換する。
// 期限当日の 09:00–10:00 を占める時間指定イベントとして表現する。

const PRIORITY_PREFIX: Record<string, string> = {
  high:   '【高】',
  medium: '',
  low:    '【低】',
}

export function mapTasksToEvents(tasks: Task[], timeZone = 'Asia/Tokyo'): CalendarEvent[] {
  const results: CalendarEvent[] = []

  // ローカルタイムゾーンの日付・時刻パーツを取得するフォーマッタ
  const localFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hour12: false,
  })
  const getPart = (parts: Intl.DateTimeFormatPart[], type: string) =>
    parts.find((p) => p.type === type)?.value ?? '0'

  for (const t of tasks) {
    if (!t.due_date || t.status === 'completed') continue
    try {
      const prefix = PRIORITY_PREFIX[t.priority ?? 'medium'] ?? ''

      // ── date-only 形式 (YYYY-MM-DD、T なし) → 常に終日 ─────────────────
      if (!t.due_date.includes('T')) {
        const datePart = t.due_date.slice(0, 10)
        if (!/^\d{4}-\d{2}-\d{2}$/.test(datePart)) continue
        const [y, mo, d] = datePart.split('-').map(Number)
        const nextDay = new Date(Date.UTC(y, mo - 1, d + 1)).toISOString().slice(0, 10)
        results.push({
          summary:     `${prefix}${t.title}`,
          description: t.description ?? undefined,
          start: { date: datePart },
          end:   { date: nextDay },
          extendedProperties: { private: { task_id: t.id } },
        })
        continue
      }

      // ── タイムスタンプ形式 → ローカルタイムゾーンで midnight 判定 ───────
      const d = new Date(t.due_date)
      if (isNaN(d.getTime())) continue

      const parts     = localFmt.formatToParts(d)
      const localDate = `${getPart(parts, 'year')}-${getPart(parts, 'month')}-${getPart(parts, 'day')}`
      const localHour = parseInt(getPart(parts, 'hour'))
      const localMin  = parseInt(getPart(parts, 'minute'))

      // ローカル 00:00 = 終日（明示的に真夜中を設定した場合を含む）
      const isAllDay = localHour === 0 && localMin === 0

      if (isAllDay) {
        const [y, mo, day] = localDate.split('-').map(Number)
        const nextDay = new Date(Date.UTC(y, mo - 1, day + 1)).toISOString().slice(0, 10)
        results.push({
          summary:     `${prefix}${t.title}`,
          description: t.description ?? undefined,
          start: { date: localDate },
          end:   { date: nextDay },
          extendedProperties: { private: { task_id: t.id } },
        })
      } else {
        const end = new Date(d.getTime() + 60 * 60 * 1000)
        results.push({
          summary:     `${prefix}${t.title}`,
          description: t.description ?? undefined,
          start: { dateTime: d.toISOString(), timeZone },
          end:   { dateTime: end.toISOString(), timeZone },
          extendedProperties: { private: { task_id: t.id } },
        })
      }
    } catch {
      // 個別タスクのパースエラーは無視して続行
    }
  }
  return results
}

// ── mapEventsToTasks ──────────────────────────────────────────────────────────
// Google Calendar イベントをアプリの TaskInsert 形式に変換する。
// 時間指定イベントは dateTime の日付部分を、終日イベントは date をそのまま due_date に使う。

export function mapEventsToTasks(events: CalendarEvent[], userId?: string): TaskInsert[] {
  return events.map((ev) => {
    // Google Calendar は all-day イベントを { date: 'YYYY-MM-DD' } で返すが
    // 型定義上は dateTime 必須のため unknown 経由でアクセスする
    const startAny = ev.start as unknown as { dateTime?: string; date?: string }
    const dueDate  = startAny.dateTime
      ? startAny.dateTime.slice(0, 10)
      : (startAny.date?.slice(0, 10) ?? null)

    return {
      user_id:     userId ?? null,
      title:       ev.summary,
      description: ev.description ?? null,
      due_date:    dueDate,
      priority:    null,
      status:      'pending' as const,
    }
  })
}

// ── resolveConflicts ──────────────────────────────────────────────────────────
// タスクと Google Calendar イベントの間で「同日 × 同タイトル」の重複を検出し、
// 最終更新が新しい方を残す（最新更新優先）。
//
// マッチングキー: due_date (YYYY-MM-DD) + タイトル正規化文字列
// 優先度プレフィックス【高】【低】はマッチング前に除去する。

function normalizeTitle(title: string): string {
  return title
    .replace(/^【[^】]*】/, '')  // 優先度プレフィックスを除去
    .trim()
    .toLowerCase()
}

export function resolveConflicts(
  events: CalendarEvent[],
  tasks: Task[],
): { events: CalendarEvent[]; tasks: Task[]; conflictsResolved: number } {
  // イベント側のインデックス: "YYYY-MM-DD::normalized-title" → CalendarEvent
  const eventIndex = new Map<string, CalendarEvent>()
  for (const ev of events) {
    const startAny = ev.start as unknown as { dateTime?: string; date?: string }
    const dateKey  = (startAny.dateTime ?? startAny.date ?? '').slice(0, 10)
    if (!dateKey) continue
    const key = `${dateKey}::${normalizeTitle(ev.summary)}`
    // 同一キーで複数あれば updated が新しい方を保持
    const existing = eventIndex.get(key)
    if (!existing || (ev.updated ?? '') > (existing.updated ?? '')) {
      eventIndex.set(key, ev)
    }
  }

  let conflictsResolved = 0
  const filteredTasks: Task[] = []

  for (const task of tasks) {
    if (!task.due_date) {
      filteredTasks.push(task)
      continue
    }
    const dateKey = task.due_date.split('T')[0]
    const key     = `${dateKey}::${normalizeTitle(task.title)}`
    const matchingEvent = eventIndex.get(key)

    if (!matchingEvent) {
      filteredTasks.push(task)
      continue
    }

    // 競合検出: updated_at vs event.updated を比較
    const taskTs  = new Date(task.updated_at).getTime()
    const eventTs = matchingEvent.updated ? new Date(matchingEvent.updated).getTime() : 0

    conflictsResolved++
    if (taskTs >= eventTs) {
      // タスクの方が新しい or 同時 → タスクを残す
      filteredTasks.push(task)
    }
    // イベントの方が新しい → タスクを除外（イベントが優先）
  }

  return { events, tasks: filteredTasks, conflictsResolved }
}

// ── helpers ───────────────────────────────────────────────────────────────────

function isOverdue(dueDate: string | null): boolean {
  if (!dueDate) return false
  return new Date(dueDate) < new Date(new Date().toDateString())
}

// ── syncCalendarData ──────────────────────────────────────────────────────────
// Google Calendar イベントと Supabase タスクを並行取得し、
// resolveConflicts で重複を処理した上で統合結果を返す。

export async function syncCalendarData(
  supabase: TypedClient,
  accessToken: string,
  range: { start: string; end: string },
  userId?: string
): Promise<SyncResult> {
  const tasksQuery = userId
    ? supabase.from('tasks').select('*').eq('user_id', userId).order('due_date', { ascending: true, nullsFirst: false })
    : supabase.from('tasks').select('*').order('due_date', { ascending: true, nullsFirst: false })

  const [events, tasksResult] = await Promise.all([
    listEvents(accessToken, range),
    tasksQuery,
  ])

  const rawTasks: Task[] = tasksResult.data ?? []

  // task 由来の Google イベントを分離
  // - display 用 events からは除外（アプリではタスクとして表示）
  // - task_id は deduplication 用に保持
  const googleTaskIds: string[] = []
  const regularEvents = events.filter((ev) => {
    const tid = ev.extendedProperties?.private?.task_id
    if (tid) { googleTaskIds.push(tid); return false }
    return true
  })

  // 競合解決: 同日同タイトルの重複を最新更新優先で解消
  const { events: resolvedEvents, tasks: resolvedTasks, conflictsResolved } =
    resolveConflicts(regularEvents, rawTasks)

  const pendingTasks  = resolvedTasks.filter((t) => t.status === 'pending')
  const overdueTasks  = pendingTasks.filter((t) => isOverdue(t.due_date))

  return {
    events:       resolvedEvents,
    tasks:        resolvedTasks,
    syncedAt:     new Date().toISOString(),
    googleTaskIds,
    summary: {
      eventsCount:       resolvedEvents.length,
      tasksCount:        resolvedTasks.length,
      pendingTasksCount: pendingTasks.length,
      overdueTasksCount: overdueTasks.length,
      conflictsResolved,
    },
  }
}

// ── updateTaskGoogleEvent ─────────────────────────────────────────────────────
// タスクに対応する Google Calendar イベントを検索して due_date で更新する。
// タスク D&D 後にサーバーサイドから呼び出す。

export async function updateTaskGoogleEvent(
  supabase: TypedClient,
  taskId: string,
  newDueDate: string,
  timeZone = 'Asia/Tokyo',
): Promise<void> {
  const accessToken = await getGoogleAccessToken(supabase)
  if (!accessToken) return

  // extendedProperties.private.task_id で Google Calendar イベントを検索
  const searchUrl =
    `https://www.googleapis.com/calendar/v3/calendars/primary/events` +
    `?privateExtendedProperty=task_id%3D${encodeURIComponent(taskId)}&maxResults=1`
  const searchRes = await fetch(searchUrl, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!searchRes.ok) return
  const searchData = (await searchRes.json()) as { items?: Array<{ id?: string }> }
  const googleEventId = searchData.items?.[0]?.id
  if (!googleEventId) return

  // 新しい start/end を構築
  const isDateOnly = !newDueDate.includes('T')
  let body: { start: object; end: object }

  if (isDateOnly) {
    const [y, mo, d] = newDueDate.slice(0, 10).split('-').map(Number)
    const nextDay = new Date(Date.UTC(y, mo - 1, d + 1)).toISOString().slice(0, 10)
    body = { start: { date: newDueDate.slice(0, 10) }, end: { date: nextDay } }
  } else {
    const start = new Date(newDueDate)
    const localH = start.getHours()
    const localM = start.getMinutes()
    if (localH === 0 && localM === 0) {
      // ローカル 00:00 → 終日
      const fmt = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
      const datePart = fmt.format(start)
      const [y, mo, d] = datePart.split('-').map(Number)
      const nextDay = new Date(Date.UTC(y, mo - 1, d + 1)).toISOString().slice(0, 10)
      body = { start: { date: datePart }, end: { date: nextDay } }
    } else {
      const end = new Date(start.getTime() + 3600000)
      body = {
        start: { dateTime: start.toISOString(), timeZone },
        end:   { dateTime: end.toISOString(),   timeZone },
      }
    }
  }

  await updateEvent(accessToken, googleEventId, body as Parameters<typeof updateEvent>[2])
}
