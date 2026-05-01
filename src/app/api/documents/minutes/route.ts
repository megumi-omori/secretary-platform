import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { generateMinutes } from '@/lib/minutes/minutesGenerator'
import { getDocumentsByType, updateDocument } from '@/lib/supabase/documents'
import type { MinutesContent, MinutesDocument, MinutesMetadata, TranscriptionStatus } from '@/types/minutes'
import type { Json } from '@/types/database'

interface PostRequestBody {
  documentId: string
  transcription: string
}

function parseMetadata(raw: Json | null): MinutesMetadata {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) {
    return { status: 'failed' }
  }
  const m = raw as Record<string, unknown>
  return {
    status: (m.status as TranscriptionStatus) ?? 'failed',
    transcriptionId: typeof m.transcriptionId === 'string' ? m.transcriptionId : undefined,
    audioUrl: typeof m.audioUrl === 'string' ? m.audioUrl : undefined,
    transcription: typeof m.transcription === 'string' ? m.transcription : undefined,
    minutes: m.minutes as MinutesMetadata['minutes'],
    errorMessage: typeof m.errorMessage === 'string' ? m.errorMessage : undefined,
    meetingDate: typeof m.meetingDate === 'string' ? m.meetingDate : undefined,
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

  const { documentId, transcription } = body
  if (!documentId || !transcription) {
    return NextResponse.json({ error: 'documentId と transcription は必須です' }, { status: 400 })
  }

  console.log('[minutes] start')
  console.log('[minutes] text length:', transcription?.length)

  let minutes: MinutesContent
  try {
    console.log('[minutes] before AI')
    minutes = await generateMinutes(transcription)
    console.log('[minutes] after AI')
  } catch (err) {
    const message = err instanceof Error ? err.message : '議事録の生成に失敗しました'
    console.error('[minutes] error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }

  const completedMetadata: MinutesMetadata = {
    status: 'completed',
    transcription,
    minutes,
  }

  try {
    console.log('[minutes] before save')
    await updateDocument(supabase, documentId, {
      processed_content: JSON.stringify(minutes),
      metadata: completedMetadata as unknown as Json,
    })
    console.log('[minutes] saved')
  } catch (err) {
    const message = err instanceof Error ? err.message : 'ドキュメントの更新に失敗しました'
    console.error('[minutes] error:', message)
    return NextResponse.json({ error: message }, { status: 500 })
  }

  console.log('[minutes] done')
  return NextResponse.json({ minutes })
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
    documents = await getDocumentsByType(supabase, user.id, 'minutes')
  } catch (err) {
    console.error('Documents fetch error:', err)
    return NextResponse.json({ error: 'ドキュメントの取得に失敗しました' }, { status: 500 })
  }

  const minutesList: MinutesDocument[] = documents.map((doc) => ({
    id: doc.id,
    title: doc.title,
    metadata: parseMetadata(doc.metadata),
    created_at: doc.created_at,
  }))

  return NextResponse.json(minutesList)
}
