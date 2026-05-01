import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import {
  getGoogleAccessToken,
  updateEvent,
  deleteEvent,
  CalendarEvent,
} from '@/lib/google-calendar'

type RouteContext = { params: Promise<{ id: string }> }

// ─────────────────────────────────────────────
// PATCH /api/calendar/events/[id]
// ─────────────────────────────────────────────
export async function PATCH(req: NextRequest, { params }: RouteContext) {
  const { id } = await params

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

  let body: Partial<CalendarEvent>
  try {
    body = (await req.json()) as Partial<CalendarEvent>
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  try {
    const updated = await updateEvent(accessToken, id, body)
    return NextResponse.json({ event: updated })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}

// ─────────────────────────────────────────────
// DELETE /api/calendar/events/[id]
// ─────────────────────────────────────────────
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  const { id } = await params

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

  try {
    await deleteEvent(accessToken, id)
    return new NextResponse(null, { status: 204 })
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 })
  }
}
