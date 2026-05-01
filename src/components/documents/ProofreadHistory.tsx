'use client'

import React from 'react'
import { Button, Spinner } from '@/components/ui'
import type { ProofreadHistoryItem } from '@/types/document'

interface ProofreadHistoryProps {
  history: ProofreadHistoryItem[]
  onRestore: (content: string) => void
  loading: boolean
}

function formatDate(iso: string): string {
  const d = new Date(iso)
  return d.toLocaleString('ja-JP', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function getSuggestionCount(metadata: unknown): number | null {
  if (!metadata || typeof metadata !== 'object') return null
  const m = metadata as Record<string, unknown>
  if (typeof m.suggestionCount === 'number') return m.suggestionCount
  if (Array.isArray(m.suggestions)) return m.suggestions.length
  return null
}

export function ProofreadHistory({ history, onRestore, loading }: ProofreadHistoryProps) {
  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 'var(--space-8)',
        }}
      >
        <Spinner size="md" aria-label="履歴を読み込み中" />
      </div>
    )
  }

  if (history.length === 0) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--space-2)',
          padding: 'var(--space-8)',
          color: 'var(--color-foreground-tertiary)',
        }}
        aria-label="校正履歴なし"
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 8v4l3 3" />
          <circle cx="12" cy="12" r="10" />
        </svg>
        <p style={{ fontSize: 'var(--text-footnote)', margin: 0 }}>履歴がありません</p>
      </div>
    )
  }

  // Sort descending by date (API should already do this, but ensure it client-side)
  const sorted = [...history].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}
      role="list"
      aria-label="校正履歴"
    >
      {sorted.map((item) => {
        const title =
          item.title ||
          (item.original_content ? item.original_content.slice(0, 30) : '（タイトルなし）')
        const displayTitle = title.length > 30 ? title.slice(0, 30) + '...' : title
        const suggestionCount = getSuggestionCount(item.metadata)

        return (
          <div
            key={item.id}
            role="listitem"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 'var(--space-4)',
              padding: 'var(--space-3) var(--space-4)',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              transition: 'background-color var(--duration-fast) var(--ease-apple)',
            }}
            onMouseEnter={(e) => {
              ;(e.currentTarget as HTMLDivElement).style.backgroundColor =
                'color-mix(in srgb, var(--color-primary) 4%, var(--color-surface))'
            }}
            onMouseLeave={(e) => {
              ;(e.currentTarget as HTMLDivElement).style.backgroundColor = 'var(--color-surface)'
            }}
          >
            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                style={{
                  fontSize: 'var(--text-footnote)',
                  fontWeight: 500,
                  color: 'var(--color-foreground)',
                  margin: 0,
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {displayTitle}
              </p>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-3)',
                  marginTop: 'var(--space-1)',
                }}
              >
                <span
                  style={{
                    fontSize: 'var(--text-caption-2)',
                    color: 'var(--color-foreground-tertiary)',
                  }}
                >
                  {formatDate(item.created_at)}
                </span>
                {suggestionCount !== null && (
                  <span
                    style={{
                      fontSize: 'var(--text-caption-2)',
                      color: 'var(--color-foreground-tertiary)',
                    }}
                  >
                    提案 {suggestionCount}件
                  </span>
                )}
              </div>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                if (item.original_content) onRestore(item.original_content)
              }}
              disabled={!item.original_content}
              aria-label={`「${displayTitle}」を復元`}
            >
              復元
            </Button>
          </div>
        )
      })}
    </div>
  )
}
