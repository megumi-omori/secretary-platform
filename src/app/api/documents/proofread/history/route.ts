import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { ProofreadHistoryItem } from '@/types/document'

export async function GET(request: NextRequest): Promise<NextResponse> {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
  }

  const { searchParams } = request.nextUrl
  const limit = Math.min(parseInt(searchParams.get('limit') ?? '20', 10), 100)
  const offset = parseInt(searchParams.get('offset') ?? '0', 10)

  const { data, error } = await supabase
    .from('documents')
    .select('id, title, original_content, processed_content, metadata, created_at')
    .eq('user_id', user.id)
    .eq('type', 'proofread')
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) {
    console.error('履歴取得エラー:', error)
    return NextResponse.json({ error: '履歴の取得中にエラーが発生しました' }, { status: 500 })
  }

  const items: ProofreadHistoryItem[] = data ?? []

  return NextResponse.json(items)
}
