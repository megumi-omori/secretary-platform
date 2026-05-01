import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { getDocumentById, updateDocument, deleteDocument } from '@/lib/supabase/documents'
import { deleteAudioFile } from '@/lib/storage/audioStorage'
import type { MinutesContent, MinutesDocument, MinutesMetadata, TranscriptionStatus } from '@/types/minutes'
import type { Json } from '@/types/database'

interface PutRequestBody {
  title?: string
  minutes?: MinutesContent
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

  const { id } = await params

  let document
  try {
    document = await getDocumentById(supabase, id)
  } catch {
    return NextResponse.json({ error: 'ドキュメントが見つかりません' }, { status: 404 })
  }

  const minutesDoc: MinutesDocument = {
    id: document.id,
    title: document.title,
    metadata: parseMetadata(document.metadata),
    created_at: document.created_at,
  }

  return NextResponse.json(minutesDoc)
}

export async function PUT(
  request: NextRequest,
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

  const { id } = await params

  let body: PutRequestBody
  try {
    body = (await request.json()) as PutRequestBody
  } catch {
    return NextResponse.json({ error: 'リクエストの形式が不正です' }, { status: 400 })
  }

  let existing
  try {
    existing = await getDocumentById(supabase, id)
  } catch {
    return NextResponse.json({ error: 'ドキュメントが見つかりません' }, { status: 404 })
  }

  const existingMeta = parseMetadata(existing.metadata)

  const updates: Record<string, unknown> = {}
  if (typeof body.title === 'string') updates.title = body.title
  if (body.minutes !== undefined) {
    updates.processed_content = JSON.stringify(body.minutes)
    const updatedMeta: MinutesMetadata = { ...existingMeta, minutes: body.minutes }
    updates.metadata = updatedMeta as unknown as Json
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: '更新するフィールドがありません' }, { status: 400 })
  }

  let updated
  try {
    updated = await updateDocument(supabase, id, updates)
  } catch {
    return NextResponse.json({ error: 'ドキュメントの更新に失敗しました' }, { status: 500 })
  }

  const minutesDoc: MinutesDocument = {
    id: updated.id,
    title: updated.title,
    metadata: parseMetadata(updated.metadata),
    created_at: updated.created_at,
  }

  return NextResponse.json(minutesDoc)
}

export async function DELETE(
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

  const { id } = await params

  let document
  try {
    document = await getDocumentById(supabase, id)
  } catch {
    return NextResponse.json({ error: 'ドキュメントが見つかりません' }, { status: 404 })
  }

  const metadata = parseMetadata(document.metadata)

  if (metadata.audioUrl) {
    try {
      await deleteAudioFile(supabase, metadata.audioUrl)
    } catch (err) {
      // Log but do not block deletion of the DB record
      console.error('Audio file deletion error:', err)
    }
  }

  try {
    await deleteDocument(supabase, id)
  } catch (err) {
    console.error('Document deletion error:', err)
    return NextResponse.json({ error: 'ドキュメントの削除に失敗しました' }, { status: 500 })
  }

  return new NextResponse(null, { status: 204 })
}
