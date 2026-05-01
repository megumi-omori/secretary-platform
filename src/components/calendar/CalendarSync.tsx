'use client'

import React from 'react'

// ── RefreshIcon ───────────────────────────────────────────────────────────────

function RefreshIcon({ spinning }: { spinning?: boolean }) {
  return (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"
      style={spinning ? { animation: 'spin 0.8s linear infinite' } : undefined}>
      <polyline points="23 4 23 10 17 10" />
      <path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10" />
    </svg>
  )
}

function CheckSmIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function AlertSmIcon() {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  )
}

// ── CalendarSync ──────────────────────────────────────────────────────────────

interface CalendarSyncProps {
  syncing: boolean
  lastSyncedAt: string | null
  syncError: string | null
  conflictsResolved?: number
  onSync: () => void
}

function formatSyncTime(iso: string): string {
  const d = new Date(iso)
  const now = new Date()
  const diffMs = now.getTime() - d.getTime()
  const diffMin = Math.floor(diffMs / 60000)
  if (diffMin < 1) return 'たった今'
  if (diffMin < 60) return `${diffMin}分前`
  return d.toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })
}

export function CalendarSync({ syncing, lastSyncedAt, syncError, conflictsResolved = 0, onSync }: CalendarSyncProps) {
  const hasError  = !!syncError
  const iconColor = syncing ? 'var(--color-primary)' : hasError ? 'var(--color-destructive)' : 'var(--color-foreground-secondary)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '2px' }}>
      <button
        type="button"
        onClick={onSync}
        disabled={syncing}
        aria-label={syncing ? '同期中...' : '同期する'}
        title={syncing ? '同期中...' : '同期する'}
        style={{
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 'var(--space-2)',
          padding: 'var(--space-2) var(--space-3)',
          borderRadius: 'var(--radius-lg)',
          border: `1px solid ${hasError ? 'color-mix(in srgb, var(--color-destructive) 40%, transparent)' : 'var(--color-border)'}`,
          backgroundColor: hasError
            ? 'color-mix(in srgb, var(--color-destructive) 8%, transparent)'
            : 'transparent',
          color: iconColor,
          fontSize: 'var(--text-footnote)', fontWeight: 500,
          cursor: syncing ? 'default' : 'pointer',
          transition: 'all var(--duration-fast) var(--ease-apple)',
        }}
        onMouseEnter={(e) => {
          if (!syncing) (e.currentTarget as HTMLButtonElement).style.color = 'var(--color-primary)'
        }}
        onMouseLeave={(e) => {
          if (!syncing) (e.currentTarget as HTMLButtonElement).style.color = iconColor
        }}
      >
        {hasError ? <AlertSmIcon /> : <RefreshIcon spinning={syncing} />}
        {syncing ? '同期中...' : hasError ? 'エラー' : '同期'}
      </button>

      {/* ステータス表示 */}
      {!syncing && lastSyncedAt && !hasError && (
        <span style={{
          fontSize: 'var(--text-caption-2)',
          color: 'var(--color-foreground-tertiary)',
          display: 'flex', alignItems: 'center', gap: '3px',
        }}>
          <CheckSmIcon />
          最終同期: {formatSyncTime(lastSyncedAt)}
        </span>
      )}
      {!syncing && hasError && (
        <span style={{
          fontSize: 'var(--text-caption-2)',
          color: 'var(--color-destructive)',
          maxWidth: '200px',
          overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
        }}
          title={syncError ?? undefined}
        >
          {syncError}
        </span>
      )}
      {!syncing && !hasError && conflictsResolved > 0 && (
        <span style={{
          fontSize: 'var(--text-caption-2)',
          color: 'var(--color-warning, #FF9F0A)',
          display: 'flex', alignItems: 'center', gap: '3px',
        }}>
          <AlertSmIcon />
          {conflictsResolved}件の重複を解消
        </span>
      )}
    </div>
  )
}
