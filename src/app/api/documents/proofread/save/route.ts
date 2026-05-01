import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { createDocument } from '@/lib/supabase/documents'
import type { Suggestion } from '@/types/document'
import type { Json } from '@/types/database'

interface SaveRequestBody {
  content: string
  corrected: string
  suggestions: Suggestion[]
  writingStyleMatch: number
}

export async function POST(request: NextRequest): Promise<NextResponse> {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
  }

  let body: SaveRequestBody
  try {
    body = (await request.json()) as SaveRequestBody
  } catch {
    return NextResponse.json({ error: 'リクエストの形式が不正です' }, { status: 400 })
  }

  const { content, corrected, suggestions, writingStyleMatch } = body

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return NextResponse.json({ error: '文章が空です' }, { status: 400 })
  }

  try {
    const doc = await createDocument(supabase, {
      user_id: user.id,
      type: 'proofread',
      title: content.slice(0, 30),
      original_content: content,
      processed_content: corrected,
      metadata: { suggestions, writingStyleMatch } as unknown as Json,
    })
    return NextResponse.json({ id: doc.id })
  } catch (err) {
    console.error('ドキュメント保存エラー:', err)
    return NextResponse.json({ error: 'ドキュメントの保存中にエラーが発生しました' }, { status: 500 })
  }
}
