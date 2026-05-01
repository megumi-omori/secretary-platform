'use client'

import React, { useState } from 'react'
import { Card, CardContent, Spinner, Button } from '@/components/ui'
import type { ResearchDocument } from '@/types/research'

interface ResearchHistoryProps {
  history: ResearchDocument[]
  loading: boolean
  onSelect: (doc: ResearchDocument) => void
  onDelete: (id: string) => void
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

function TrashIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  )
}

function HistoryIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="1 4 1 10 7 10" />
      <path d="M3.51 15a9 9 0 1 0 .49-4.95" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="9 18 15 12 9 6" />
    </svg>
  )
}

interface ResearchHistoryItemProps {
  doc: ResearchDocument
  onSelect: (doc: ResearchDocument) => void
  onDelete: (id: string) => void
}

function ResearchHistoryItem({ doc, onSelect, onDelete }: ResearchHistoryItemProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)

  return (
    <Card hoverable clickable onClick={() => onSelect(doc)} aria-label={`リサーチ: ${doc.title}`}>
      <CardContent>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Title */}
            <h4
              style={{
                fontSize: 'var(--text-subheadline)',
                fontWeight: 600,
                color: 'var(--color-foreground)',
                margin: '0 0 var(--space-1) 0',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                letterSpacing: 'var(--tracking-subheadline)',
              }}
            >
              {doc.title}
            </h4>

            {/* Date */}
            <p
              style={{
                fontSize: 'var(--text-footnote)',
                color: 'var(--color-foreground-tertiary)',
                margin: 0,
              }}
            >
              {formatDate(doc.created_at)}
            </p>
          </div>

          {/* Delete action */}
          <div onClick={(e) => e.stopPropagation()} style={{ flexShrink: 0 }}>
            {confirmingDelete ? (
              <div style={{ display: 'flex', gap: 'var(--space-2)', alignItems: 'center' }}>
                <span
                  style={{
                    fontSize: 'var(--text-caption-1)',
                    color: 'var(--color-foreground-secondary)',
                    whiteSpace: 'nowrap',
                  }}
                >
                  削除しますか？
                </span>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => {
                    onDelete(doc.id)
                    setConfirmingDelete(false)
                  }}
                  aria-label="削除を確認"
                >
                  削除
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setConfirmingDelete(false)}
                  aria-label="キャンセル"
                >
                  キャンセル
                </Button>
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                <button
                  type="button"
                  onClick={() => setConfirmingDelete(true)}
                  aria-label={`「${doc.title}」を削除`}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '32px',
                    height: '32px',
                    borderRadius: 'var(--radius-md)',
                    border: 'none',
                    backgroundColor: 'transparent',
                    color: 'var(--color-foreground-tertiary)',
                    cursor: 'pointer',
                    transition:
                      'background-color var(--duration-fast) var(--ease-apple), color var(--duration-fast) var(--ease-apple)',
                  }}
                  onMouseEnter={(e) => {
                    const el = e.currentTarget
                    el.style.backgroundColor =
                      'color-mix(in srgb, var(--color-destructive) 10%, transparent)'
                    el.style.color = 'var(--color-destructive)'
                  }}
                  onMouseLeave={(e) => {
                    const el = e.currentTarget
                    el.style.backgroundColor = 'transparent'
                    el.style.color = 'var(--color-foreground-tertiary)'
                  }}
                >
                  <TrashIcon />
                </button>
                <span style={{ color: 'var(--color-foreground-tertiary)' }}>
                  <ChevronRightIcon />
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function ResearchHistory({
  history,
  loading,
  onSelect,
  onDelete,
}: ResearchHistoryProps) {
  const displayedHistory = history.slice(0, 10)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Section heading */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
        }}
      >
        <span
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '28px',
            height: '28px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'color-mix(in srgb, var(--color-foreground-secondary) 15%, transparent)',
            color: 'var(--color-foreground-secondary)',
            flexShrink: 0,
          }}
        >
          <HistoryIcon />
        </span>
        <h3
          style={{
            fontSize: 'var(--text-subheadline)',
            fontWeight: 700,
            color: 'var(--color-foreground)',
            margin: 0,
            letterSpacing: 'var(--tracking-subheadline)',
          }}
        >
          リサーチ履歴
        </h3>
      </div>

      {loading ? (
        <div
          role="status"
          aria-label="履歴を読み込み中"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 'var(--space-8)',
          }}
        >
          <Spinner size="md" />
        </div>
      ) : displayedHistory.length === 0 ? (
        <p
          style={{
            fontSize: 'var(--text-body)',
            color: 'var(--color-foreground-tertiary)',
            textAlign: 'center',
            padding: 'var(--space-6) var(--space-4)',
            margin: 0,
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-xl)',
          }}
        >
          まだリサーチ履歴がありません
        </p>
      ) : (
        <div
          role="list"
          aria-label="リサーチ履歴"
          style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
        >
          {displayedHistory.map((doc) => (
            <div key={doc.id} role="listitem">
              <ResearchHistoryItem doc={doc} onSelect={onSelect} onDelete={onDelete} />
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
