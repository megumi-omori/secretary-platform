import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { proofreadText } from '@/lib/ai/openai'
import { DocumentType, ProofreadResponse } from '@/types/document'
import { WritingStylePatterns } from '@/lib/ai/prompts'
import type { Json } from '@/types/database'

interface RequestBody {
  content: string
  documentType: DocumentType
  applyUserStyle: boolean
}

function isValidDocumentType(value: unknown): value is DocumentType {
  return ['email', 'report', 'proposal', 'general'].includes(value as string)
}

function calcWritingStyleMatch(styleCount: number): number {
  if (styleCount === 0) return 100
  if (styleCount === 1) return 80
  if (styleCount === 2) return 60
  return 40
}

function extractWritingStylePatterns(patterns: Json | null): WritingStylePatterns | null {
  if (typeof patterns !== 'object' || patterns === null || Array.isArray(patterns)) return null
  const p = patterns as Record<string, Json | undefined>
  if (
    typeof p.formalityLevel === 'number' &&
    typeof p.averageSentenceLength === 'number' &&
    Array.isArray(p.commonPhrases)
  ) {
    return {
      formalityLevel: p.formalityLevel,
      averageSentenceLength: p.averageSentenceLength,
      commonPhrases: (p.commonPhrases as Json[]).filter((x): x is string => typeof x === 'string'),
    }
  }
  return null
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

  let body: RequestBody
  try {
    body = (await request.json()) as RequestBody
  } catch {
    return NextResponse.json({ error: 'リクエストの形式が不正です' }, { status: 400 })
  }

  const { content, documentType, applyUserStyle } = body

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return NextResponse.json({ error: '文章を入力してください' }, { status: 400 })
  }

  if (!isValidDocumentType(documentType)) {
    return NextResponse.json({ error: '文書タイプが不正です' }, { status: 400 })
  }

  let userStyle: WritingStylePatterns | null = null
  if (applyUserStyle) {
    const { data: styleData } = await supabase
      .from('writing_styles')
      .select('style_patterns')
      .eq('user_id', user.id)
      .maybeSingle()

    if (styleData) {
      userStyle = extractWritingStylePatterns(styleData.style_patterns)
    }
  }

  let corrected: string
  let suggestions: Awaited<ReturnType<typeof proofreadText>>['suggestions']

  try {
    const result = await proofreadText(content, documentType, userStyle)
    corrected = result.corrected
    suggestions = result.suggestions
  } catch (err) {
    console.error('OpenAI API エラー:', err)
    return NextResponse.json({ error: 'AI校正処理中にエラーが発生しました' }, { status: 500 })
  }

  const styleCount = suggestions.filter((s) => s.type === 'style').length
  const writingStyleMatch = calcWritingStyleMatch(styleCount)

  const response: ProofreadResponse = {
    original: content,
    corrected,
    suggestions,
    writingStyleMatch,
  }

  return NextResponse.json(response)
}
