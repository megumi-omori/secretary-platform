import { SupabaseClient } from '@supabase/supabase-js'

export interface CalendarEvent {
  id?: string
  summary: string
  description?: string
  // timed event: dateTime + timeZone / all-day event: date only
  start: { dateTime?: string; timeZone?: string; date?: string }
  end:   { dateTime?: string; timeZone?: string; date?: string }
  updated?: string  // ISO 8601 — Google Calendar API が返す最終更新時刻
  extendedProperties?: {
    private?: Record<string, string>
    shared?:  Record<string, string>
  }
}

interface ListEventsParams {
  start: string
  end: string
}

const CALENDAR_API_BASE =
  'https://www.googleapis.com/calendar/v3/calendars/primary/events'

/**
 * Google アクセストークンを取得する。
 * 優先順位: (1) セッションの provider_token → (2) user_metadata に保存済みの refreshed token
 * いずれも取得できない場合は null を返す。
 */
export async function getGoogleAccessToken(
  supabase: SupabaseClient
): Promise<string | null> {
  const { data: { session }, error } = await supabase.auth.getSession()
  if (error) return null

  // (1) ログイン直後のセッショントークン
  if (session?.provider_token) return session.provider_token

  // (2) /api/calendar/auth POST で更新・保存したトークン
  const { data: { user } } = await supabase.auth.getUser()
  const meta = user?.user_metadata as Record<string, unknown> | undefined
  const metaToken     = meta?.google_access_token as string | undefined
  const metaExpiresAt = meta?.google_token_expires_at as number | undefined

  if (metaToken && metaExpiresAt && metaExpiresAt > Date.now()) {
    return metaToken
  }

  return null
}

/**
 * 指定期間のカレンダーイベント一覧を取得する。
 */
export async function listEvents(
  accessToken: string,
  { start, end }: ListEventsParams
): Promise<CalendarEvent[]> {
  const url = new URL(CALENDAR_API_BASE)
  url.searchParams.set('timeMin', start)
  url.searchParams.set('timeMax', end)
  url.searchParams.set('singleEvents', 'true')
  url.searchParams.set('orderBy', 'startTime')

  const res = await fetch(url.toString(), {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Google Calendar listEvents failed (${res.status}): ${body}`)
  }

  const data = (await res.json()) as { items?: CalendarEvent[] }
  return data.items ?? []
}

/**
 * カレンダーイベントを新規作成する。
 */
export async function createEvent(
  accessToken: string,
  event: CalendarEvent
): Promise<CalendarEvent> {
  const res = await fetch(CALENDAR_API_BASE, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
    cache: 'no-store',
  })

  if (!res.ok) {
    const body = await res.text()
    let detail = body
    try {
      const parsed = JSON.parse(body) as { error?: { message?: string; errors?: unknown[] } }
      if (parsed.error?.message) {
        detail = parsed.error.message
        if (parsed.error.errors) detail += ` — ${JSON.stringify(parsed.error.errors)}`
      }
    } catch { /* use raw body */ }
    throw new Error(`Google Calendar createEvent failed (${res.status}): ${detail}`)
  }

  return (await res.json()) as CalendarEvent
}

/**
 * 既存のカレンダーイベントを更新する（PATCH）。
 */
export async function updateEvent(
  accessToken: string,
  eventId: string,
  event: Partial<CalendarEvent>
): Promise<CalendarEvent> {
  const url = `${CALENDAR_API_BASE}/${encodeURIComponent(eventId)}`

  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(event),
    cache: 'no-store',
  })

  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Google Calendar updateEvent failed (${res.status}): ${body}`)
  }

  return (await res.json()) as CalendarEvent
}

/**
 * カレンダーイベントを削除する。
 */
export async function deleteEvent(
  accessToken: string,
  eventId: string
): Promise<void> {
  const url = `${CALENDAR_API_BASE}/${encodeURIComponent(eventId)}`

  const res = await fetch(url, {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  })

  // 204 No Content が正常レスポンス
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Google Calendar deleteEvent failed (${res.status}): ${body}`)
  }
}
