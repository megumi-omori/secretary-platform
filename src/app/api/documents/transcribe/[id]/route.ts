import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getTranscriptionStatus } from '@/lib/transcription/assemblyai'
import { getDocumentById, updateDocument } from '@/lib/supabase/documents'
import type { MinutesMetadata, TranscriptionStatus } from '@/types/minutes'
import type { Json } from '@/types/database'

const STATUS_PROGRESS: Record<TranscriptionStatus, number> = {
  uploading: 10,
  transcribing: 40,
  generating: 70,
  completed: 100,
  failed: 0,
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

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
): Promise<NextResponse> {
  const supabase = await createServerSupabaseClient()

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser()

  if (authError || !user) {
    return NextResponse.json({ error: '認証が必要です' }, { status: 401 })
  }

  const { id: documentId } = await params

  let document
  try {
    document = await getDocumentById(supabase, documentId)
  } catch {
    return NextResponse.json({ error: 'ドキュメントが見つかりません' }, { status: 404 })
  }

  const metadata = parseMetadata(document.metadata)
  console.log('[transcribe/status] DB metadata.status:', metadata.status)

  if (metadata.status === 'completed' || metadata.status === 'failed' || !metadata.transcriptionId) {
    return NextResponse.json(
      { status: metadata.status, progress: STATUS_PROGRESS[metadata.status] ?? 0 },
    )
  }

  console.log('[transcribe/status] transcriptionId:', metadata.transcriptionId)

  let assemblyStatus: Awaited<ReturnType<typeof getTranscriptionStatus>>
  try {
    assemblyStatus = await getTranscriptionStatus(metadata.transcriptionId)
    console.log('[transcribe/status] assemblyStatus:', assemblyStatus)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    if (message.includes('ASSEMBLYAI_API_KEY')) {
      return NextResponse.json({
        status: 'failed' as TranscriptionStatus,
        progress: 0,
        error: 'AssemblyAI APIキーが設定されていません',
      })
    }
    return NextResponse.json({ status: 'failed' as TranscriptionStatus, progress: 0, error: message })
  }

  // ASSEMBLYAI_API_KEY missing handled inside getTranscriptionStatus (returns error status)
  if (assemblyStatus.status === 'error' && assemblyStatus.error?.includes('ASSEMBLYAI_API_KEY')) {
    return NextResponse.json({
      status: 'failed' as TranscriptionStatus,
      progress: 0,
      error: 'AssemblyAI APIキーが設定されていません',
    })
  }

  if (assemblyStatus.status === 'completed' && assemblyStatus.text) {
    // generating済みの場合はDB上書きしない（minutes生成との競合防止）
    if (metadata.status !== 'generating') {
      const updatedMetadata: MinutesMetadata = {
        ...metadata,
        status: 'generating',
        transcription: assemblyStatus.text,
      }
      try {
        await updateDocument(supabase, documentId, {
          original_content: assemblyStatus.text,
          metadata: updatedMetadata as unknown as Json,
        })
      } catch (err) {
        console.error('Document update error after transcription complete:', err)
      }
    }
    return NextResponse.json({
      status: 'generating' as TranscriptionStatus,
      progress: STATUS_PROGRESS.generating,
      transcription: assemblyStatus.text,
    })
  }

  if (assemblyStatus.status === 'error') {
    const failedMetadata: MinutesMetadata = {
      ...metadata,
      status: 'failed',
      errorMessage: assemblyStatus.error,
    }
    try {
      await updateDocument(supabase, documentId, {
        metadata: failedMetadata as unknown as Json,
      })
    } catch (err) {
      console.error('Document update error on transcription failure:', err)
    }
    return NextResponse.json({
      status: 'failed' as TranscriptionStatus,
      progress: 0,
      error: assemblyStatus.error,
    })
  }

  // queued or processing — still in progress
  return NextResponse.json({
    status: 'transcribing' as TranscriptionStatus,
    progress: STATUS_PROGRESS.transcribing,
  })
}
