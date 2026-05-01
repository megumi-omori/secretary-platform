'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import type { TranscriptionStatus } from '@/types/minutes'

export function useTranscription() {
  const [status, setStatus] = useState<TranscriptionStatus | null>(null)
  const [progress, setProgress] = useState(0)
  const [transcription, setTranscription] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const documentIdRef = useRef<string | null>(null)
  const minutesGeneratedRef = useRef(false)

  const clearPolling = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  useEffect(() => {
    return () => {
      clearPolling()
    }
  }, [clearPolling])

  const pollStatus = useCallback(async (documentId: string) => {
    try {
      const res = await fetch(`/api/documents/transcribe/${documentId}`)
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { error?: string })?.error ?? `ステータス取得に失敗しました (${res.status})`
        )
      }

      const data: {
        status: TranscriptionStatus
        progress: number
        transcription?: string
        error?: string
      } = await res.json()

      console.log('[useTranscription] poll response:', data)

      setStatus(data.status)
      setProgress(data.progress ?? 0)

      if (data.transcription) {
        setTranscription(data.transcription)
      }

      if (data.status === 'generating' && !minutesGeneratedRef.current) {
        minutesGeneratedRef.current = true
        try {
          const minutesRes = await fetch('/api/documents/minutes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              documentId,
              transcription: data.transcription ?? '',
            }),
          })
          if (!minutesRes.ok) {
            const body = await minutesRes.json().catch(() => ({}))
            throw new Error(
              (body as { error?: string })?.error ?? `議事録生成に失敗しました (${minutesRes.status})`
            )
          }
          // 成功: polling を止めて completed に遷移
          clearPolling()
          setStatus('completed')
          setProgress(100)
        } catch (err) {
          // 失敗: polling を止めて failed に遷移
          clearPolling()
          setStatus('failed')
          setError(err instanceof Error ? err.message : '議事録生成に失敗しました')
        }
        return
      }

      if (data.status === 'completed' || data.status === 'failed') {
        clearPolling()
        if (data.status === 'failed') {
          setError(data.error ?? '文字起こし処理に失敗しました')
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ステータス取得に失敗しました')
      clearPolling()
      setStatus('failed')
    }
  }, [clearPolling])

  async function start(documentId: string, audioUrl: string): Promise<void> {
    setError(null)
    setStatus('transcribing')
    setProgress(0)
    setTranscription(null)
    minutesGeneratedRef.current = false
    documentIdRef.current = documentId

    try {
      const res = await fetch('/api/documents/transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId, audioUrl }),
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { error?: string })?.error ?? `文字起こし開始に失敗しました (${res.status})`
        )
      }

      // Start polling every 3 seconds
      clearPolling()
      intervalRef.current = setInterval(() => {
        pollStatus(documentId)
      }, 3000)

      // Poll immediately too
      await pollStatus(documentId)
    } catch (err) {
      setError(err instanceof Error ? err.message : '文字起こしに失敗しました')
      setStatus('failed')
    }
  }

  function reset() {
    clearPolling()
    setStatus(null)
    setProgress(0)
    setTranscription(null)
    setError(null)
    documentIdRef.current = null
    minutesGeneratedRef.current = false
  }

  return { status, progress, transcription, error, start, reset }
}
