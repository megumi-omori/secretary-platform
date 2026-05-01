import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'

export async function GET() {
  const supabase = await createServerSupabaseClient()
  const { data: { session }, error } = await supabase.auth.getSession()

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }

  if (!session) {
    return NextResponse.json({ session: null, user: null }, { status: 200 })
  }

  return NextResponse.json({
    session: {
      access_token: session.access_token,
      expires_at: session.expires_at,
    },
    user: {
      id: session.user.id,
      email: session.user.email,
      name: session.user.user_metadata?.full_name ?? null,
      avatar_url: session.user.user_metadata?.avatar_url ?? null,
    },
  })
}
