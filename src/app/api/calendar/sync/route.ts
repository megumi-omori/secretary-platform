import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getGoogleAccessToken, createEvent } from '@/lib/google-calendar'
import { syncCalendarData, mapTasksToEvents } from '@/lib/calendarSync'

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/calendar/sync
// body: { start: string (ISO 8601), end: string (ISO 8601) }
//
// 双方向同期:
//   Google → App : Google Calendar イベントを取得してアプリ表示に反映
//   App → Google : due_date を持つ pending タスクを Google Calendar にプッシュ
// ─────────────────────────────────────────────────────────────────────────────
export async function GET() {
  return NextResponse.json({ ok: true, ping: 'sync route alive' })
}

export async function POST(req: NextRequest) {
  console.log('[sync] POST handler invoked')
  try {
    // ── 認証 ─────────────────────────────────────────────────────────────────
    const supabase = await createServerSupabaseClient()
    console.log('[sync] supabase client created')

    const { data: { user }, error: authError } = await supabase.auth.getUser()
    if (authError || !user) {
      console.error('[sync] auth error:', authError)
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const accessToken = await getGoogleAccessToken(supabase)
    if (!accessToken) {
      console.error('[sync] no access token — provider_token missing and no valid meta token')
      return NextResponse.json(
        { error: 'Googleカレンダーへのアクセス権限が必要です', code: 'calendar_permission_required' },
        { status: 401 }
      )
    }
    console.log('[sync] accessToken acquired (length:', accessToken.length, ')')

    // ── リクエストボディ ───────────────────────────────────────────────────────
    let start: string
    let end: string
    try {
      const body = (await req.json()) as { start?: string; end?: string }
      if (!body.start || !body.end) throw new Error('missing fields')
      start = body.start
      end   = body.end
    } catch (parseErr) {
      console.error('[sync] request body parse error:', parseErr)
      return NextResponse.json(
        { error: 'Request body must include "start" and "end" as ISO 8601 strings.' },
        { status: 400 }
      )
    }
    console.log('[sync] range:', start, '→', end)

    // ── Google → App 同期 ─────────────────────────────────────────────────────
    let result: Awaited<ReturnType<typeof syncCalendarData>>
    try {
      result = await syncCalendarData(supabase, accessToken, { start, end }, user.id)
      console.log(`[sync] syncCalendarData done: events=${result.events.length} tasks=${result.tasks.length}`)
    } catch (syncErr) {
      console.error('[sync] syncCalendarData threw:', syncErr)
      return NextResponse.json(
        { error: `同期データ取得エラー: ${syncErr instanceof Error ? syncErr.message : String(syncErr)}` },
        { status: 500 }
      )
    }

    // ── App → Google プッシュ ─────────────────────────────────────────────────
    // 二重登録防止:
    //   (1) task_id 一致 — 新しいイベント（extendedProperties 付き）
    //   (2) タイトル×日付 一致 — 古いイベント（task_id なし、修正前に作成）
    const pushedTaskIds = new Set(result.googleTaskIds)

    const stripPrefix = (s: string) => s.replace(/^【[^】]*】/, '').trim().toLowerCase()
    const existingKeys = new Set(
      result.events.map((ev) => {
        const dateKey = ev.start.date ?? ev.start.dateTime?.slice(0, 10) ?? ''
        return `${dateKey}::${stripPrefix(ev.summary)}`
      })
    )

    const taskEvents = mapTasksToEvents(result.tasks)
    console.log(`[sync] taskEvents: ${taskEvents.length}, by task_id: ${pushedTaskIds.size}, by title+date: ${existingKeys.size}`)

    let pushedToGoogle = 0
    const pushErrors: string[] = []
    await Promise.allSettled(
      taskEvents.map(async (ev) => {
        const taskId  = ev.extendedProperties?.private?.task_id ?? ''
        const dateKey = ev.start.date ?? ev.start.dateTime?.slice(0, 10) ?? ''
        const evKey   = `${dateKey}::${stripPrefix(ev.summary)}`

        if (pushedTaskIds.has(taskId)) {
          console.log(`[sync] skip (task_id exists): "${ev.summary}"`)
          return
        }
        if (existingKeys.has(evKey)) {
          console.log(`[sync] skip (title+date exists): "${ev.summary}" on ${dateKey}`)
          return
        }
        try {
          console.log(`[sync] createEvent: "${ev.summary}" task_id=${taskId} start=${ev.start.dateTime ?? ev.start.date}`)
          await createEvent(accessToken, ev)
          pushedToGoogle++
          console.log(`[sync] ✓ created: "${ev.summary}"`)
        } catch (err) {
          const msg = `"${ev.summary}": ${err instanceof Error ? err.message : String(err)}`
          console.error(`[sync] ✗ createEvent failed: ${msg}`)
          pushErrors.push(msg)
        }
      })
    )

    return NextResponse.json({
      ...result,
      pushedToGoogle,
      ...(pushErrors.length > 0 && { pushErrors }),
    })
  } catch (err) {
    console.error('[sync] unhandled error:', err)
    return NextResponse.json(
      { error: `サーバーエラー: ${err instanceof Error ? err.message : String(err)}` },
      { status: 500 }
    )
  }
}
