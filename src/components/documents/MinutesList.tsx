'use client'

import React, { useState } from 'react'
import { Card, CardContent, Badge, Spinner, Button } from '@/components/ui'
import type { MinutesDocument, TranscriptionStatus } from '@/types/minutes'

interface MinutesListProps {
  minutes: MinutesDocument[]
  loading: boolean
  onSelect: (id: string) => void
  onDelete: (id: string) => void
}

function getStatusBadge(status: TranscriptionStatus): {
  variant: 'success' | 'error' | 'warning'
  label: string
} {
  switch (status) {
    case 'completed':
      return { variant: 'success', label: '完了' }
    case 'failed':
      return { variant: 'error', label: 'エラー' }
    default:
      return { variant: 'warning', label: '処理中' }
  }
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

function FileTextIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <polyline points="14 2 14 8 20 8" />
      <line x1="16" y1="13" x2="8" y2="13" />
      <line x1="16" y1="17" x2="8" y2="17" />
      <polyline points="10 9 9 9 8 9" />
    </svg>
  )
}

function CheckCircleIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  )
}

function ArrowIcon() {
  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 16 16 12 12 8" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  )
}

interface MinutesCardProps {
  doc: MinutesDocument
  onSelect: (id: string) => void
  onDelete: (id: string) => void
}

function MinutesCard({ doc, onSelect, onDelete }: MinutesCardProps) {
  const [confirmingDelete, setConfirmingDelete] = useState(false)
  const { variant: badgeVariant, label: badgeLabel } = getStatusBadge(doc.metadata.status)
  const isProcessing = doc.metadata.status !== 'completed' && doc.metadata.status !== 'failed'
  const decisionsCount = doc.metadata.minutes?.decisions.length ?? 0
  const actionsCount = doc.metadata.minutes?.nextActions.length ?? 0

  return (
    <Card
      hoverable
      clickable
      onClick={() => onSelect(doc.id)}
      aria-label={`議事録: ${doc.title}`}
    >
      <CardContent>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-4)' }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            {/* Title row */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                flexWrap: 'wrap',
                marginBottom: 'var(--space-2)',
              }}
            >
              <h3
                style={{
                  fontSize: 'var(--text-headline)',
                  fontWeight: 600,
                  color: 'var(--color-foreground)',
                  margin: 0,
                  letterSpacing: 'var(--tracking-headline)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {doc.title}
              </h3>
              <Badge variant={badgeVariant} size="sm">
                {isProcessing ? (
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-1)' }}>
                    <Spinner size="xs" variant="primary" />
                    {badgeLabel}
                  </span>
                ) : (
                  badgeLabel
                )}
              </Badge>
            </div>

            {/* Date */}
            <p
              style={{
                fontSize: 'var(--text-footnote)',
                color: 'var(--color-foreground-tertiary)',
                margin: '0 0 var(--space-3) 0',
              }}
            >
              {formatDate(doc.created_at)}
            </p>

            {/* Stats */}
            {doc.metadata.status === 'completed' && (
              <div style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap' }}>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-1)',
                    color: 'var(--color-success)',
                  }}
                >
                  <CheckCircleIcon />
                  <span
                    style={{
                      fontSize: 'var(--text-footnote)',
                      fontWeight: 500,
                    }}
                  >
                    決定事項 {decisionsCount}件
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 'var(--space-1)',
                    color: 'var(--color-warning)',
                  }}
                >
                  <ArrowIcon />
                  <span
                    style={{
                      fontSize: 'var(--text-footnote)',
                      fontWeight: 500,
                    }}
                  >
                    アクション {actionsCount}件
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Delete action */}
          <div
            onClick={(e) => e.stopPropagation()}
            style={{ flexShrink: 0 }}
          >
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
                  transition: 'background-color var(--duration-fast) var(--ease-apple), color var(--duration-fast) var(--ease-apple)',
                }}
                onMouseEnter={(e) => {
                  const el = e.currentTarget
                  el.style.backgroundColor = 'color-mix(in srgb, var(--color-destructive) 10%, transparent)'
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
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

export function MinutesList({ minutes, loading, onSelect, onDelete }: MinutesListProps) {
  const [query, setQuery] = useState('')
  const filtered = query.trim()
    ? minutes.filter((doc) => doc.title.toLowerCase().includes(query.toLowerCase()))
    : minutes

  if (loading) {
    return (
      <div
        role="status"
        aria-label="読み込み中"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'var(--space-16)',
        }}
      >
        <Spinner size="lg" />
      </div>
    )
  }

  if (minutes.length === 0) {
    return (
      <div
        role="status"
        aria-label="議事録なし"
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 'var(--space-24) var(--space-8)',
          backgroundColor: 'var(--color-surface)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-2xl)',
          boxShadow: 'var(--shadow-elevation-1)',
          textAlign: 'center',
          gap: 'var(--space-4)',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '72px',
            height: '72px',
            borderRadius: 'var(--radius-2xl)',
            backgroundColor: 'color-mix(in srgb, var(--color-primary) 12%, transparent)',
            color: 'var(--color-primary)',
            marginBottom: 'var(--space-2)',
          }}
        >
          <FileTextIcon />
        </div>
        <h3
          style={{
            fontSize: 'var(--text-title-3)',
            fontWeight: 600,
            color: 'var(--color-foreground)',
            margin: 0,
          }}
        >
          議事録がありません
        </h3>
        <p
          style={{
            fontSize: 'var(--text-body)',
            color: 'var(--color-foreground-secondary)',
            maxWidth: '360px',
            margin: 0,
          }}
        >
          「新規作成」ボタンから音声ファイルをアップロードして、AIが自動で議事録を生成します。
        </p>
      </div>
    )
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Search */}
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="議事録を検索..."
        aria-label="議事録を検索"
        style={{
          width: '100%', boxSizing: 'border-box',
          fontSize: 'var(--text-body)', color: 'var(--color-foreground)',
          backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-lg)', padding: 'var(--space-3) var(--space-4)',
          outline: 'none', fontFamily: 'inherit',
        }}
      />
      <div
        role="list"
        aria-label="議事録一覧"
        style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}
      >
        {filtered.length === 0 && query ? (
          <p style={{ textAlign: 'center', color: 'var(--color-foreground-tertiary)', fontSize: 'var(--text-body)', padding: 'var(--space-8) 0' }}>
            「{query}」に一致する議事録が見つかりません
          </p>
        ) : (
          filtered.map((doc) => (
            <div key={doc.id} role="listitem">
              <MinutesCard doc={doc} onSelect={onSelect} onDelete={onDelete} />
            </div>
          ))
        )}
      </div>
    </div>
  )
}
