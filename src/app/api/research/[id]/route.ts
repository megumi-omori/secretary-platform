import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getDocumentById, deleteDocument } from '@/lib/supabase/documents'
import type { ResearchDocument, ResearchMetadata, ResearchStatus } from '@/types/research'
import type { Json } from '@/types/database'

function parseMetadata(raw: Json | null): ResearchMetadata {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { status: 'failed', query: '' }
  }
  const m = raw as Record<string, unknown>

  const summary =
    typeof m.summary === 'object' && m.summary !== null
      ? (m.summary as ResearchMetadata['summary'])
      : undefined

  const sources = Array.isArray(m.sources)
    ? (m.sources as ResearchMetadata['sources'])
    : undefined

  return {
    status: (m.status as ResearchStatus) ?? 'failed',
    query: typeof m.query === 'string' ? m.query : '',
    optimizedQuery: typeof m.optimizedQuery === 'string' ? m.optimizedQuery : undefined,
    summary,
    sources,
    errorMessage: typeof m.errorMessage === 'string' ? m.errorMessage : undefined,
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
  }

  const { id } = await params

  let document
  try {
    document = await getDocumentById(supabase, id)
  } catch (err) {
    console.error('[research/[id]] GET error:', err)
    return NextResponse.json({ error: 'ドキュメントの取得に失敗しました' }, { status: 404 })
  }

  if (document.user_id !== user.id) {
    return NextResponse.json({ error: 'アクセスが拒否されました' }, { status: 403 })
  }

  const researchDocument: ResearchDocument = {
    id: document.id,
    title: document.title,
    metadata: parseMetadata(document.metadata),
    created_at: document.created_at,
  }

  return NextResponse.json(researchDocument)
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
): Promise<NextResponse> {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
  }

  const { id } = await params

  let document
  try {
    document = await getDocumentById(supabase, id)
  } catch (err) {
    console.error('[research/[id]] DELETE fetch error:', err)
    return NextResponse.json({ error: 'ドキュメントが見つかりません' }, { status: 404 })
  }

  if (document.user_id !== user.id) {
    return NextResponse.json({ error: 'アクセスが拒否されました' }, { status: 403 })
  }

  try {
    await deleteDocument(supabase, id)
  } catch (err) {
    console.error('[research/[id]] DELETE error:', err)
    return NextResponse.json({ error: 'ドキュメントの削除に失敗しました' }, { status: 500 })
  }

  return new NextResponse(null, { status: 204 })
}
