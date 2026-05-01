import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { analyzeWritingStyle, WritingStylePatterns } from '@/lib/ai/openai'
import { Json } from '@/types/database'

interface RequestBody {
  content: string
}

// 指数移動平均で既存値と新値をブレンドする（新しいサンプルの重み = 1/sampleCount）
function ema(prev: number, next: number, sampleCount: number): number {
  const alpha = 1 / sampleCount
  return prev * (1 - alpha) + next * alpha
}

function extractExistingPatterns(patterns: Json | null): WritingStylePatterns | null {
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

  const { content } = body

  if (!content || typeof content !== 'string' || content.trim().length === 0) {
    return NextResponse.json({ error: '文章を入力してください' }, { status: 400 })
  }

  let newPatterns: WritingStylePatterns
  try {
    newPatterns = await analyzeWritingStyle(content)
  } catch (err) {
    console.error('OpenAI API エラー:', err)
    return NextResponse.json({ error: 'AI文体分析中にエラーが発生しました' }, { status: 500 })
  }

  const { data: existing } = await supabase
    .from('writing_styles')
    .select('style_patterns, sample_count')
    .eq('user_id', user.id)
    .maybeSingle()

  let mergedPatterns: WritingStylePatterns
  let newSampleCount: number

  if (existing) {
    const prev = extractExistingPatterns(existing.style_patterns)
    const prevCount = existing.sample_count ?? 0
    newSampleCount = prevCount + 1

    if (prev) {
      const mergedPhrases = Array.from(
        new Set([...prev.commonPhrases, ...newPatterns.commonPhrases])
      )
      mergedPatterns = {
        formalityLevel: Math.round(ema(prev.formalityLevel, newPatterns.formalityLevel, newSampleCount)),
        averageSentenceLength: Math.round(
          ema(prev.averageSentenceLength, newPatterns.averageSentenceLength, newSampleCount)
        ),
        commonPhrases: mergedPhrases,
      }
    } else {
      mergedPatterns = newPatterns
    }

    const { error } = await supabase
      .from('writing_styles')
      .update({
        style_patterns: mergedPatterns as unknown as Json,
        sample_count: newSampleCount,
        updated_at: new Date().toISOString(),
      })
      .eq('user_id', user.id)

    if (error) {
      console.error('文体データ更新エラー:', error)
      return NextResponse.json({ error: '文体データの更新中にエラーが発生しました' }, { status: 500 })
    }
  } else {
    newSampleCount = 1
    mergedPatterns = newPatterns

    const { error } = await supabase.from('writing_styles').insert({
      user_id: user.id,
      style_patterns: mergedPatterns as unknown as Json,
      sample_count: 1,
      updated_at: new Date().toISOString(),
    })

    if (error) {
      console.error('文体データ挿入エラー:', error)
      return NextResponse.json({ error: '文体データの保存中にエラーが発生しました' }, { status: 500 })
    }
  }

  return NextResponse.json({ success: true, updatedSampleCount: newSampleCount })
}
