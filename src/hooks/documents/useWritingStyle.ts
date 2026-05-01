'use client'

import { useState } from 'react'
import type { WritingStyleData } from '@/types/document'

export function useWritingStyle() {
  const [style, setStyle] = useState<WritingStyleData | null>(null)
  const [loading, setLoading] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function fetchStyle(): Promise<void> {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/documents/writing-style')
      if (!res.ok) throw new Error(`サーバーエラー (${res.status})`)
      const data: WritingStyleData | null = await res.json()
      setStyle(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '文体情報の取得に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  async function analyzeText(content: string): Promise<void> {
    setAnalyzing(true)
    setError(null)
    try {
      const res = await fetch('/api/documents/writing-style/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content }),
      })
      if (!res.ok) throw new Error(`サーバーエラー (${res.status})`)
      // Refresh style data after successful analysis
      await fetchStyle()
    } catch (err) {
      setError(err instanceof Error ? err.message : '文体の学習に失敗しました')
    } finally {
      setAnalyzing(false)
    }
  }

  return { style, loading, analyzing, error, fetchStyle, analyzeText }
}
