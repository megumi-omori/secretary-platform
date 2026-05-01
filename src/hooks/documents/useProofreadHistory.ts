'use client'

import { useState } from 'react'
import type { ProofreadHistoryItem } from '@/types/document'

export function useProofreadHistory() {
  const [history, setHistory] = useState<ProofreadHistoryItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function fetchHistory(): Promise<void> {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/documents/proofread/history?limit=20&offset=0')
      if (!res.ok) throw new Error(`サーバーエラー (${res.status})`)
      const data: ProofreadHistoryItem[] = await res.json()
      setHistory(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '履歴の取得に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  function restoreItem(item: ProofreadHistoryItem): string {
    return item.original_content ?? ''
  }

  return { history, loading, error, fetchHistory, restoreItem }
}
