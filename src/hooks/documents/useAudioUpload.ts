'use client'

import { useState } from 'react'

interface UploadResult {
  documentId: string
  audioUrl: string
}

export function useAudioUpload() {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function upload(file: File, meetingTitle: string): Promise<UploadResult | null> {
    setUploading(true)
    setError(null)

    try {
      const formData = new FormData()
      formData.append('file', file)
      if (meetingTitle) {
        formData.append('meetingTitle', meetingTitle)
      }

      const res = await fetch('/api/documents/upload', {
        method: 'POST',
        body: formData,
      })

      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { error?: string })?.error ?? `アップロードに失敗しました (${res.status})`
        )
      }

      const data: UploadResult = await res.json()
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'アップロードに失敗しました')
      return null
    } finally {
      setUploading(false)
    }
  }

  return { uploading, error, upload }
}
