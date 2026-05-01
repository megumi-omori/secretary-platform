'use client'

import { useState, useCallback } from 'react'
import type { MinutesDocument, MinutesContent } from '@/types/minutes'

export function useMinutes() {
  const [minutes, setMinutes] = useState<MinutesDocument[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchMinutes = useCallback(async (): Promise<void> => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/documents/minutes')
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { error?: string })?.error ?? `取得に失敗しました (${res.status})`
        )
      }
      const data: MinutesDocument[] = await res.json()
      setMinutes(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : '議事録の取得に失敗しました')
    } finally {
      setLoading(false)
    }
  }, [])

  const getMinute = useCallback(async (id: string): Promise<MinutesDocument | null> => {
    try {
      const res = await fetch(`/api/documents/minutes/${id}`)
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { error?: string })?.error ?? `取得に失敗しました (${res.status})`
        )
      }
      const data: MinutesDocument = await res.json()
      return data
    } catch (err) {
      setError(err instanceof Error ? err.message : '議事録の取得に失敗しました')
      return null
    }
  }, [])

  const updateMinute = useCallback(
    async (id: string, updates: { title?: string; minutes?: MinutesContent }): Promise<void> => {
      try {
        const res = await fetch(`/api/documents/minutes/${id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(updates),
        })
        if (!res.ok) {
          const body = await res.json().catch(() => ({}))
          throw new Error(
            (body as { error?: string })?.error ?? `更新に失敗しました (${res.status})`
          )
        }
        const updated: MinutesDocument = await res.json()
        setMinutes((prev) => prev.map((m) => (m.id === id ? updated : m)))
      } catch (err) {
        setError(err instanceof Error ? err.message : '議事録の更新に失敗しました')
        throw err
      }
    },
    []
  )

  const deleteMinute = useCallback(async (id: string): Promise<void> => {
    try {
      const res = await fetch(`/api/documents/minutes/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok && res.status !== 204) {
        const body = await res.json().catch(() => ({}))
        throw new Error(
          (body as { error?: string })?.error ?? `削除に失敗しました (${res.status})`
        )
      }
      setMinutes((prev) => prev.filter((m) => m.id !== id))
    } catch (err) {
      setError(err instanceof Error ? err.message : '議事録の削除に失敗しました')
      throw err
    }
  }, [])

  return { minutes, loading, error, fetchMinutes, getMinute, updateMinute, deleteMinute }
}
