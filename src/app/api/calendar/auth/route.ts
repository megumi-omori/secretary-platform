import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'
import { createServerSupabaseClient } from '@/lib/supabase/server'

const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token'

// ─────────────────────────────────────────────────────────────────────────────
// GET /api/calendar/auth
// Google Calendar 認証ステータスを返す。
// provider_token がセッションにあれば authenticated、
// provider_refresh_token があれば canRefresh: true を返す。
// ─────────────────────────────────────────────────────────────────────────────
export async function GET() {
  const supabase = await createServerSupabaseClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: { session } } = await supabase.auth.getSession()

  const hasProviderToken  = !!session?.provider_token
  const hasRefreshToken   = !!session?.provider_refresh_token

  // metadata に保存済みの refreshed token があるか確認
  const meta = user.user_metadata as Record<string, unknown> | undefined
  const metaToken      = meta?.google_access_token as string | undefined
  const metaExpiresAt  = meta?.google_token_expires_at as number | undefined
  const metaTokenValid = !!(metaToken && metaExpiresAt && metaExpiresAt > Date.now())

  const authenticated = hasProviderToken || metaTokenValid

  return NextResponse.json({
    status:        authenticated ? 'authenticated' : 'unauthenticated',
    userId:        user.id,
    canRefresh:    hasRefreshToken,
    requiresReauth: !authenticated && !hasRefreshToken,
    source:        hasProviderToken ? 'session' : metaTokenValid ? 'metadata' : null,
  })
}

// ─────────────────────────────────────────────────────────────────────────────
// POST /api/calendar/auth
// provider_refresh_token を使って Google アクセストークンを更新する。
// 取得した access_token は Supabase user_metadata に保存する。
// ─────────────────────────────────────────────────────────────────────────────
export async function POST() {
  const supabase = await createServerSupabaseClient()

  const { data: { user }, error: authError } = await supabase.auth.getUser()
  if (authError || !user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  const { data: { session } } = await supabase.auth.getSession()
  const refreshToken = session?.provider_refresh_token

  if (!refreshToken) {
    return NextResponse.json(
      {
        error: 'リフレッシュトークンがありません。再ログインが必要です。',
        requiresReauth: true,
      },
      { status: 401 }
    )
  }

  const clientId     = process.env.GOOGLE_CLIENT_ID
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    return NextResponse.json(
      { error: 'Google OAuth credentials が未設定です。', code: 'missing_credentials' },
      { status: 500 }
    )
  }

  // Google token endpoint を叩いてアクセストークンを更新する
  const tokenRes = await fetch(GOOGLE_TOKEN_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id:     clientId,
      client_secret: clientSecret,
      refresh_token: refreshToken,
      grant_type:    'refresh_token',
    }),
    cache: 'no-store',
  })

  if (!tokenRes.ok) {
    const body = await tokenRes.text()
    return NextResponse.json(
      {
        error: `Googleトークンの更新に失敗しました (${tokenRes.status}): ${body}`,
        requiresReauth: true,
      },
      { status: 401 }
    )
  }

  const tokenData = (await tokenRes.json()) as {
    access_token: string
    expires_in: number
    token_type: string
  }

  const expiresAt = Date.now() + tokenData.expires_in * 1000

  // service_role で user_metadata にトークンを保存する（RLS バイパス）
  const adminClient = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )

  const { error: updateError } = await adminClient.auth.admin.updateUserById(user.id, {
    user_metadata: {
      ...user.user_metadata,
      google_access_token:    tokenData.access_token,
      google_token_expires_at: expiresAt,
    },
  })

  if (updateError) {
    return NextResponse.json(
      { error: `トークンの保存に失敗しました: ${updateError.message}` },
      { status: 500 }
    )
  }

  return NextResponse.json({
    status:    'refreshed',
    expiresIn: tokenData.expires_in,
    expiresAt: new Date(expiresAt).toISOString(),
  })
}
