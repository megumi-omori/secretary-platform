'use client'

import { useState } from 'react'
import type { DocumentType, ProofreadResponse } from '@/types/document'

export function useProofread() {
  const [result, setResult] = useState<ProofreadResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  async function proofread(
    content: string,
    documentType: DocumentType,
    applyUserStyle: boolean
  ): Promise<void> {
    setLoading(true)
    setError(null)
    setSaved(false)
    try {
      const res = await fetch('/api/documents/proofread', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content, documentType, applyUserStyle }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error((body as { error?: string })?.error ?? `サーバーエラー (${res.status})`)
      }
      const data: ProofreadResponse = await res.json()
      setResult(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '校正に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  async function save(): Promise<void> {
    if (!result) return
    setSaving(true)
    try {
      const res = await fetch('/api/documents/proofread/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content: result.original,
          corrected: result.corrected,
          suggestions: result.suggestions,
          writingStyleMatch: result.writingStyleMatch,
        }),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error((body as { error?: string })?.error ?? `サーバーエラー (${res.status})`)
      }
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存に失敗しました')
    } finally {
      setSaving(false)
    }
  }

  function reset() {
    setResult(null)
    setError(null)
    setSaved(false)
  }

  return { result, loading, error, saving, saved, proofread, save, reset }
}
