'use client'

import React from 'react'
import { Button } from '@/components/ui'
import type { ViewMode } from './types'

// ── Icons ──────────────────────────────────────────────────────────────────────

function ChevronLeftIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M15 18l-6-6 6-6" />
    </svg>
  )
}

function ChevronRightIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 18l6-6-6-6" />
    </svg>
  )
}

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

// ── CalendarHeader ────────────────────────────────────────────────────────────

interface CalendarHeaderProps {
  viewMode: ViewMode
  navigationLabel: string
  isOnToday: boolean
  onPrev: () => void
  onNext: () => void
  onToday: () => void
  onViewChange: (mode: ViewMode) => void
  onAdd: () => void
  syncSlot?: React.ReactNode
}

const VIEW_LABELS: Record<ViewMode, string> = { month: '月', week: '週', day: '日' }

export function CalendarHeader({
  viewMode, navigationLabel, isOnToday,
  onPrev, onNext, onToday, onViewChange, onAdd, syncSlot,
}: CalendarHeaderProps) {
  const titleMinWidth = viewMode === 'month' ? '140px' : viewMode === 'week' ? '260px' : '200px'

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      marginBottom: 'var(--space-4)', flexWrap: 'wrap', gap: 'var(--space-3)',
    }}>
      {/* 左：ナビゲーション */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <Button variant="ghost" size="sm" onClick={onPrev} aria-label="前へ">
          <ChevronLeftIcon />
        </Button>
        <h3 style={{
          fontSize: 'var(--text-title-3)', fontWeight: 600, color: 'var(--color-foreground)',
          letterSpacing: 'var(--tracking-title-3)', margin: 0,
          minWidth: titleMinWidth, textAlign: 'center',
        }}>
          {navigationLabel}
        </h3>
        <Button variant="ghost" size="sm" onClick={onNext} aria-label="次へ">
          <ChevronRightIcon />
        </Button>
      </div>

      {/* 右：今日ボタン + 表示切替 + 同期 + 追加 */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        {!isOnToday && (
          <Button variant="outline" size="sm" onClick={onToday}>今日</Button>
        )}

        {/* 表示モード切替 */}
        <div style={{
          display: 'inline-flex', borderRadius: 'var(--radius-lg)',
          border: '1px solid var(--color-border)', overflow: 'hidden',
        }}>
          {(['month', 'week', 'day'] as ViewMode[]).map((mode) => (
            <button key={mode} type="button" onClick={() => onViewChange(mode)}
              style={{
                padding: 'var(--space-2) var(--space-4)',
                fontSize: 'var(--text-footnote)',
                fontWeight: viewMode === mode ? 600 : 400,
                color: viewMode === mode ? 'var(--color-primary)' : 'var(--color-foreground-secondary)',
                backgroundColor: viewMode === mode
                  ? 'color-mix(in srgb, var(--color-primary) 10%, transparent)'
                  : 'transparent',
                border: 'none', cursor: 'pointer',
                transition: 'all var(--duration-fast) var(--ease-apple)',
              }}>
              {VIEW_LABELS[mode]}
            </button>
          ))}
        </div>

        {/* 同期ボタンスロット */}
        {syncSlot}

        {/* 追加ボタン */}
        <Button variant="primary" size="sm" leftIcon={<PlusIcon />} onClick={onAdd} aria-label="予定またはタスクを追加">
          追加
        </Button>
      </div>
    </div>
  )
}
