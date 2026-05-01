import { AssemblyAI } from 'assemblyai'

function getClient(): AssemblyAI {
  const apiKey = process.env.ASSEMBLYAI_API_KEY
  if (!apiKey || apiKey.trim() === '') {
    throw new Error('ASSEMBLYAI_API_KEY が設定されていません')
  }
  return new AssemblyAI({ apiKey })
}

export async function startTranscription(audioUrl: string): Promise<string> {
  console.log('[AssemblyAI] startTranscription called')
  const client = getClient()
  console.log('[AssemblyAI] audio_url:', audioUrl)

  // audio_url の到達確認
  try {
    const headRes = await fetch(audioUrl, { method: 'HEAD' })
    console.log('[AssemblyAI] audio_url HEAD status:', headRes.status, headRes.statusText)
  } catch (headErr) {
    console.error('[AssemblyAI] audio_url HEAD fetch failed:', headErr)
  }

  let transcript
  try {
    transcript = await client.transcripts.submit({
      audio_url: audioUrl,
      language_code: 'ja',
      speech_models: ['universal-3-pro', 'universal-2'],
    })
  } catch (err) {
    console.error('[AssemblyAI] transcripts.submit error:', err)
    throw err
  }

  console.log('[AssemblyAI] transcript id:', transcript.id)
  console.log('[AssemblyAI] transcript status:', transcript.status)
  if (transcript.error) {
    console.error('[AssemblyAI] transcript.error:', transcript.error)
  }

  return transcript.id
}

export async function getTranscriptionStatus(transcriptionId: string): Promise<{
  status: 'queued' | 'processing' | 'completed' | 'error'
  text?: string
  error?: string
}> {
  try {
    const client = getClient()
    const transcript = await client.transcripts.get(transcriptionId)

    if (transcript.status === 'completed') {
      return { status: 'completed', text: transcript.text ?? undefined }
    }

    if (transcript.status === 'error') {
      return { status: 'error', error: transcript.error ?? 'Transcription failed' }
    }

    if (transcript.status === 'processing') {
      return { status: 'processing' }
    }

    return { status: 'queued' }
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return { status: 'error', error: message }
  }
}
