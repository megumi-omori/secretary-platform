import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { startTranscription } from '@/lib/transcription/assemblyai'
import { updateDocument } from '@/lib/supabase/documents'
import type { MinutesMetadata } from '@/types/minutes'
import type { Json } from '@/types/database'

interface RequestBody {
  documentId: string
  audioUrl: string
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

  const { documentId, audioUrl } = body
  if (!documentId || !audioUrl) {
    return NextResponse.json({ error: 'documentId と audioUrl は必須です' }, { status: 400 })
  }

  let transcriptionId: string
  try {
    transcriptionId = await startTranscription(audioUrl)
  } catch (err) {
    const message = err instanceof Error ? err.message : '文字起こしの開始に失敗しました'
    // AssemblyAI key missing — return structured error instead of 500
    if (message.includes('ASSEMBLYAI_API_KEY')) {
      return NextResponse.json(
        { error: 'AssemblyAI APIキーが設定されていません' },
        { status: 503 },
      )
    }
    console.error('AssemblyAI start error:', err)
    return NextResponse.json({ error: message }, { status: 500 })
  }

  const metadata: MinutesMetadata = {
    status: 'transcribing',
    transcriptionId,
    audioUrl,
  }

  try {
    await updateDocument(supabase, documentId, {
      metadata: metadata as unknown as Json,
    })
  } catch (err) {
    console.error('Document metadata update error:', err)
    return NextResponse.json({ error: 'ドキュメントの更新に失敗しました' }, { status: 500 })
  }

  return NextResponse.json({ transcriptionId })
}
