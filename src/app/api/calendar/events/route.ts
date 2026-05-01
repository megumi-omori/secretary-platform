import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import {
  getGoogleAccessToken,
  listEvents,
  createEvent,
  CalendarEvent,
} from '@/lib/google-calendar'

// ─────────────────────────────────────────────
// GET /api/calendar/events?start=<ISO>&end=<ISO>
// ─────────────────────────────────────────────
export async function GET(req: NextRequest) {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const accessToken = await getGoogleAccessToken(supabase)
  if (!accessToken) {
    return NextResponse.json(
      { error: 'Googleカレンダーへのアクセス権限が必要です', code: 'calendar_permission_required' },
      { status: 401 }
    )
  }

  const { searchParams } = req.nextUrl
  const start = searchParams.get('start')
  const end = searchParams.get('end')

  if (!start || !end) {
    return NextResponse.json(
      { error: 'Query parameters "start" and "end" are required (ISO 8601)' },
      { status: 400 }
    )
  }

  try {
    const events = await listEvents(accessToken, { start, end })
    // task 由来イベント（extendedProperties.private.task_id あり）は
    // アプリ側ではタスクとして扱うため除外する
    const filteredEvents = events.filter(
      (ev) => !ev.extendedProperties?.private?.task_id
    )
    return NextResponse.json({ events: filteredEvents })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

// ─────────────────────────────────────────────
// POST /api/calendar/events
// ─────────────────────────────────────────────
export async function POST(req: NextRequest) {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const accessToken = await getGoogleAccessToken(supabase)
  if (!accessToken) {
    return NextResponse.json(
      { error: 'Googleカレンダーへのアクセス権限が必要です', code: 'calendar_permission_required' },
      { status: 401 }
    )
  }

  let body: CalendarEvent
  try {
    body = (await req.json()) as CalendarEvent
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  if (!body.summary || !body.start?.dateTime || !body.end?.dateTime) {
    return NextResponse.json(
      { error: 'Fields "summary", "start.dateTime", and "end.dateTime" are required' },
      { status: 400 }
    )
  }

  try {
    const created = await createEvent(accessToken, body)
    return NextResponse.json({ event: created }, { status: 201 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
