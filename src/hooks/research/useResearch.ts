'use client'

import { useState } from 'react'
import type { ResearchDocument } from '@/types/research'

export function useResearch() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const executeResearch = async (query: string): Promise<ResearchDocument | null> => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/research', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { error?: string })?.error ?? `リサーチに失敗しました (${res.status})`
        )
      }
      const data: ResearchDocument = await res.json()
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : 'リサーチの実行に失敗しました')
      return null
    } finally {
      setLoading(false)
    }
  }

  return { loading, error, executeResearch }
}
