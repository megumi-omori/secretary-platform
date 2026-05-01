'use client'

import { useState, useCallback } from 'react'
import type { ResearchDocument } from '@/types/research'

export function useResearchHistory() {
  const [history, setHistory] = useState<ResearchDocument[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchHistory = useCallback(async (): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/research')
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { error?: string })?.error ?? `取得に失敗しました (${res.status})`
        )
      }
      const data: ResearchDocument[] = await res.json()
      setHistory(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'リサーチ履歴の取得に失敗しました')
    } finally {
      setLoading(false)
    }
  }, [])

  const deleteResearch = useCallback(async (id: string): Promise<void> => {
    try {
      const res = await fetch(`/api/research/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok && res.status !== 204) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { error?: string })?.error ?? `削除に失敗しました (${res.status})`
        )
      }
      setHistory((prev) => prev.filter((r) => r.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'リサーチの削除に失敗しました')
      throw err
    }
  }, [])

  return { history, loading, error, fetchHistory, deleteResearch }
}
