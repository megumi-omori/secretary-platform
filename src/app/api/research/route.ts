import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { optimizePrompt } from '@/lib/research/promptOptimizer'
import { searchWeb } from '@/lib/research/perplexityClient'
import { generateResearchSummary } from '@/lib/research/summarizer'
import { createDocument, getDocumentsByType } from '@/lib/supabase/documents'
import type { ResearchDocument, ResearchMetadata, ResearchStatus } from '@/types/research'
import type { Json } from '@/types/database'

interface PostRequestBody {
  query: string
}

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

export async function POST(request: NextRequest): Promise<NextResponse> {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
  }

  let body: PostRequestBody
  try {
    body = (await request.json()) as PostRequestBody
  } catch {
    return NextResponse.json({ error: 'リクエストの形式が不正です' }, { status: 400 })
  }

  const { query } = body
  if (!query || typeof query !== 'string' || query.trim() === '') {
    return NextResponse.json({ error: 'query は必須です' }, { status: 400 })
  }

  console.log('[research] start, query:', query)

  let optimizedQuery: string
  try {
    optimizedQuery = await optimizePrompt(query)
    console.log('[research] optimized query:', optimizedQuery)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'クエリの最適化に失敗しました'
    console.error('[research] optimizePrompt error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }

  let rawText: string
  let citations: string[]
  try {
    const result = await searchWeb(optimizedQuery)
    rawText = result.text
    citations = result.citations
    console.log('[research] searchWeb done, text length:', rawText.length, 'citations:', citations.length)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Web検索に失敗しました'
    console.error('[research] searchWeb error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }

  let summary: Awaited<ReturnType<typeof generateResearchSummary>>
  try {
    summary = await generateResearchSummary(query, rawText, citations)
    console.log('[research] summary generated')
  } catch (err) {
    const message = err instanceof Error ? err.message : 'サマリーの生成に失敗しました'
    console.error('[research] generateResearchSummary error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }

  const metadata: ResearchMetadata = {
    status: 'completed',
    query,
    optimizedQuery,
    summary: summary.summary,
    sources: summary.sources,
  }

  let document
  try {
    document = await createDocument(supabase, {
      user_id: user.id,
      type: 'research',
      title: query.slice(0, 100),
      original_content: rawText,
      processed_content: JSON.stringify(summary.summary),
      metadata: metadata as unknown as Json,
    })
    console.log('[research] document created, id:', document.id)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'ドキュメントの保存に失敗しました'
    console.error('[research] createDocument error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }

  const researchDocument: ResearchDocument = {
    id: document.id,
    title: document.title,
    metadata,
    created_at: document.created_at,
  }

  console.log('[research] done')
  return NextResponse.json(researchDocument)
}

export async function GET(): Promise<NextResponse> {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
  }

  let documents
  try {
    documents = await getDocumentsByType(supabase, user.id, 'research')
  } catch (err) {
    console.error('[research] fetch error:', err)
    return NextResponse.json({ error: 'ドキュメントの取得に失敗しました' }, { status: 500 })
  }

  const researchList: ResearchDocument[] = documents.map((doc) => ({
    id: doc.id,
    title: doc.title,
    metadata: parseMetadata(doc.metadata),
    created_at: doc.created_at,
  }))

  return NextResponse.json(researchList)
}
