import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { WritingStyleData } from '@/types/document'
import { Json } from '@/types/database'

function extractFormalityLevel(patterns: Json | null): number | null {
  if (typeof patterns !== 'object' || patterns === null || Array.isArray(patterns)) return null
  const p = patterns as Record<string, Json | undefined>
  return typeof p.formalityLevel === 'number' ? p.formalityLevel : null
}

function extractAverageSentenceLength(patterns: Json | null): number | null {
  if (typeof patterns !== 'object' || patterns === null || Array.isArray(patterns)) return null
  const p = patterns as Record<string, Json | undefined>
  return typeof p.averageSentenceLength === 'number' ? p.averageSentenceLength : null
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

  const { data, error } = await supabase
    .from('writing_styles')
    .select('style_patterns, sample_count, updated_at')
    .eq('user_id', user.id)
    .maybeSingle()

  if (error) {
    console.error('文体データ取得エラー:', error)
    return NextResponse.json({ error: '文体データの取得中にエラーが発生しました' }, { status: 500 })
  }

  if (!data) {
    return NextResponse.json(null)
  }

  const result: WritingStyleData = {
    sampleCount: data.sample_count,
    formalityLevel: extractFormalityLevel(data.style_patterns),
    averageSentenceLength: extractAverageSentenceLength(data.style_patterns),
    updatedAt: data.updated_at,
  }

  return NextResponse.json(result)
}
