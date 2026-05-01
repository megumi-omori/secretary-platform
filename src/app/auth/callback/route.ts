import { NextRequest, NextResponse } from 'next/server'
import { createServerClient } from '@supabase/ssr'
import { createClient } from '@supabase/supabase-js'
import { cookies } from 'next/headers'
import type { Database } from '@/types/database'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/dashboard'

  console.log('[callback] 開始 code:', code ? '取得済み' : 'なし')

  if (!code) {
    return NextResponse.redirect(`${origin}/login?error=server_error`)
  }

  // ── Step 1: セッションを確立する ──────────────────────────────────────────
  const cookieStore = await cookies()
  const supabase = createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return cookieStore.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) =>
            cookieStore.set(name, value, options)
          )
        },
      },
    }
  )

  const { error: sessionError } = await supabase.auth.exchangeCodeForSession(code)
  console.log('[callback] exchangeCodeForSession error:', sessionError)

  if (sessionError) {
    return NextResponse.redirect(`${origin}/login?error=${encodeURIComponent(sessionError.message)}`)
  }

  // ── Step 2: ログインユーザーを取得 ────────────────────────────────────────
  const { data: { user }, error: userError } = await supabase.auth.getUser()
  console.log('[callback] getUser user:', user)
  console.log('[callback] getUser error:', userError)

  if (!user) {
    console.error('[callback] user が取得できませんでした')
    return NextResponse.redirect(`${origin}/login?error=server_error`)
  }

  // ── Step 3: public.users へ upsert ───────────────────────────────────────
  // service_role キーで RLS をバイパスする（サーバーサイドのみ使用可）
  const adminClient = createClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  )

  const upsertPayload = {
    id:        user.id,
    email:     user.email ?? '',
    name:      (user.user_metadata?.full_name as string | undefined)
                 ?? (user.user_metadata?.name as string | undefined)
                 ?? '',
    google_id: user.id,           // 要件通り一旦 user.id を使用
  }

  console.log('[callback] upsert payload:', upsertPayload)

  const { data: upsertData, error: upsertError } = await adminClient
    .from('users')
    .upsert(upsertPayload, { onConflict: 'id' })
    .select()
    .single()

  console.log('[callback] upsert data:', upsertData)
  console.log('[callback] upsert error:', upsertError)

  if (upsertError) {
    // 保存失敗でもログイン自体は続行（ダッシュボードへ進む）
    console.error('[callback] public.users への保存に失敗しました:', upsertError)
  } else {
    console.log('[callback] public.users への保存成功:', upsertData)
  }

  return NextResponse.redirect(`${origin}${next}`)
}
