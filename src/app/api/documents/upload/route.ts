import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase/server'
import { uploadAudioFile } from '@/lib/storage/audioStorage'
import { createDocument, updateDocument } from '@/lib/supabase/documents'
import type { MinutesMetadata } from '@/types/minutes'
import type { Json } from '@/types/database'

const MAX_FILE_SIZE = 100 * 1024 * 1024 // 100MB
const ALLOWED_MIME_TYPES = new Set([
  'audio/mpeg',
  'audio/wav',
  'audio/x-wav',
  'audio/mp4',
  'audio/m4a',
  'audio/x-m4a',
  'video/mp4',
  'video/webm',
  'audio/webm',
])
const ALLOWED_EXTENSIONS = new Set(['mp3', 'wav', 'm4a', 'mp4', 'webm'])

function getExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() ?? ''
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

  let formData: FormData
  try {
    formData = await request.formData()
  } catch {
    return NextResponse.json({ error: 'リクエストの形式が不正です' }, { status: 400 })
  }

  const fileEntry = formData.get('file')
  if (!fileEntry || !(fileEntry instanceof Blob)) {
    return NextResponse.json({ error: 'ファイルが指定されていません' }, { status: 400 })
  }

  const file = fileEntry as File
  const fileName = 'name' in file ? (file as File).name : 'audio'

  if (file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'ファイルサイズが100MBを超えています' }, { status: 413 })
  }

  const ext = getExtension(fileName)
  if (!ALLOWED_EXTENSIONS.has(ext) && !ALLOWED_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: '対応していないファイル形式です。mp3, wav, m4a, mp4, webm のいずれかを使用してください' },
      { status: 400 },
    )
  }

  const meetingTitle = (formData.get('meetingTitle') as string | null) ?? '無題の会議'

  let audioUrl: string
  try {
    audioUrl = await uploadAudioFile(supabase, user.id, file, fileName)
  } catch (err) {
    console.error('Audio upload error:', err)
    return NextResponse.json({ error: '音声ファイルのアップロードに失敗しました' }, { status: 500 })
  }

  const initialMetadata: MinutesMetadata = {
    status: 'uploading',
    audioUrl,
  }

  let document
  try {
    document = await createDocument(supabase, {
      user_id: user.id,
      type: 'minutes',
      title: meetingTitle,
      metadata: initialMetadata as unknown as Json,
    })
  } catch (err) {
    console.error('Document create error:', err)
    return NextResponse.json({ error: 'ドキュメントの作成に失敗しました' }, { status: 500 })
  }

  const transcribingMetadata: MinutesMetadata = {
    ...initialMetadata,
    status: 'transcribing',
  }

  try {
    await updateDocument(supabase, document.id, {
      metadata: transcribingMetadata as unknown as Json,
    })
  } catch (err) {
    console.error('Document status update error:', err)
    // Non-fatal: document exists, transcription can still proceed
  }

  return NextResponse.json({ documentId: document.id, audioUrl })
}
