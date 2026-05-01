'use client'

import React, { useState } from 'react'
import { Button, Badge, Tabs, Spinner } from '@/components/ui'
import type { ProofreadResponse, Suggestion } from '@/types/document'

interface ProofreadResultProps {
  result: ProofreadResponse
  onAnalyzeStyle: () => void
  analyzing: boolean
  onSave: () => void
  saving: boolean
  saved: boolean
}

type SuggestionType = Suggestion['type']

const SUGGESTION_TABS: { id: SuggestionType; label: string }[] = [
  { id: 'spelling', label: '誤字脱字' },
  { id: 'grammar', label: '文法' },
  { id: 'style', label: '文体' },
  { id: 'structure', label: '構成' },
]

const TYPE_COLOR: Record<SuggestionType, string> = {
  spelling: 'var(--color-destructive)',
  grammar: 'var(--color-warning)',
  style: 'var(--color-primary)',
  structure: 'var(--color-success)',
}

const TYPE_BADGE_VARIANT: Record<SuggestionType, 'error' | 'warning' | 'primary' | 'success'> = {
  spelling: 'error',
  grammar: 'warning',
  style: 'primary',
  structure: 'success',
}

function ConfidenceBadge({ confidence }: { confidence: number }) {
  const pct = Math.round(confidence * 100)
  const variant = pct >= 80 ? 'success' : pct >= 50 ? 'warning' : 'error'
  return (
    <Badge variant={variant} size="sm">
      {pct}%
    </Badge>
  )
}

function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const accentColor = TYPE_COLOR[suggestion.type]
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-2)',
        padding: 'var(--space-4)',
        borderRadius: 'var(--radius-lg)',
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderLeft: `3px solid ${accentColor}`,
      }}
    >
      {/* original → suggested */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            fontSize: 'var(--text-footnote)',
            color: 'var(--color-destructive)',
            textDecoration: 'line-through',
            wordBreak: 'break-word',
          }}
        >
          {suggestion.original}
        </span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-foreground-tertiary)"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          style={{ flexShrink: 0 }}
        >
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
        <span
          style={{
            fontSize: 'var(--text-footnote)',
            color: 'var(--color-success)',
            fontWeight: 600,
            wordBreak: 'break-word',
          }}
        >
          {suggestion.suggested}
        </span>
        <ConfidenceBadge confidence={suggestion.confidence} />
      </div>

      {/* explanation */}
      <p
        style={{
          fontSize: 'var(--text-caption-1)',
          color: 'var(--color-foreground-secondary)',
          margin: 0,
          lineHeight: 1.5,
        }}
      >
        {suggestion.explanation}
      </p>
    </div>
  )
}

export function ProofreadResult({ result, onAnalyzeStyle, analyzing, onSave, saving, saved }: ProofreadResultProps) {
  const [activeTab, setActiveTab] = useState<SuggestionType>('spelling')
  const [copied, setCopied] = useState(false)

  const byType = (type: SuggestionType) => result.suggestions.filter((s) => s.type === type)
  const activeSuggestions = byType(activeTab)
  const totalCount = result.suggestions.length

  async function handleCopy() {
    await navigator.clipboard.writeText(result.corrected)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const matchScore = Math.round(result.writingStyleMatch)
  const matchColor =
    matchScore >= 70
      ? 'var(--color-success)'
      : matchScore >= 40
        ? 'var(--color-warning)'
        : 'var(--color-destructive)'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Style match score + learn button */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
          flexWrap: 'wrap',
        }}
      >
        <div style={{ flex: 1, minWidth: '200px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: 'var(--space-2)',
            }}
          >
            <span
              style={{
                fontSize: 'var(--text-footnote)',
                color: 'var(--color-foreground-secondary)',
                fontWeight: 500,
              }}
            >
              文体一致度
            </span>
            <span
              style={{
                fontSize: 'var(--text-footnote)',
                fontWeight: 700,
                color: matchColor,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {matchScore}%
            </span>
          </div>
          {/* Progress bar */}
          <div
            style={{
              height: '6px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-border)',
              overflow: 'hidden',
            }}
            role="progressbar"
            aria-valuenow={matchScore}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`文体一致度 ${matchScore}%`}
          >
            <div
              style={{
                height: '100%',
                width: `${matchScore}%`,
                backgroundColor: matchColor,
                borderRadius: 'var(--radius-full)',
                transition: 'width var(--duration-slow) var(--ease-apple)',
              }}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <Button
            variant="outline"
            size="sm"
            onClick={onAnalyzeStyle}
            disabled={analyzing}
            aria-label="この文章で文体を学習する"
          >
            {analyzing ? (
              <>
                <Spinner size="xs" variant="primary" />
                学習中...
              </>
            ) : (
              'この文章で文体を学習'
            )}
          </Button>

          <Button
            variant={saved ? 'secondary' : 'primary'}
            size="sm"
            onClick={onSave}
            disabled={saving || saved}
            aria-label="校正結果を履歴に保存する"
          >
            {saving ? (
              <>
                <Spinner size="xs" variant="primary" />
                保存中...
              </>
            ) : saved ? (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                保存済み
              </>
            ) : (
              <>
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                  <polyline points="17 21 17 13 7 13 7 21" />
                  <polyline points="7 3 7 8 15 8" />
                </svg>
                履歴に保存
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Corrected text */}
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 'var(--space-3)',
          }}
        >
          <h3
            style={{
              fontSize: 'var(--text-subheadline)',
              fontWeight: 600,
              color: 'var(--color-foreground)',
              margin: 0,
            }}
          >
            校正後テキスト
          </h3>
          <Button variant="ghost" size="sm" onClick={handleCopy} aria-label="校正後テキストをコピー">
            {copied ? (
              <>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="var(--color-success)"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                コピー済み
              </>
            ) : (
              <>
                <svg
                  width="14"
                  height="14"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect width="14" height="14" x="8" y="8" rx="2" ry="2" />
                  <path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2" />
                </svg>
                コピー
              </>
            )}
          </Button>
        </div>
        <div
          style={{
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-xl)',
            border: '1px solid var(--color-border)',
            backgroundColor: 'color-mix(in srgb, var(--color-success) 4%, var(--color-surface))',
            fontSize: 'var(--text-body)',
            lineHeight: 1.7,
            color: 'var(--color-foreground)',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-word',
            minHeight: '100px',
          }}
        >
          {result.corrected}
        </div>
      </div>

      {/* Suggestions */}
      <div>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 'var(--space-3)',
          }}
        >
          <h3
            style={{
              fontSize: 'var(--text-subheadline)',
              fontWeight: 600,
              color: 'var(--color-foreground)',
              margin: 0,
            }}
          >
            提案
          </h3>
          {totalCount > 0 && (
            <Badge variant="default" size="sm">
              {totalCount}件
            </Badge>
          )}
        </div>

        {totalCount === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 'var(--space-2)',
              padding: 'var(--space-8)',
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'color-mix(in srgb, var(--color-success) 6%, var(--color-surface))',
              border: '1px solid color-mix(in srgb, var(--color-success) 20%, transparent)',
            }}
          >
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="var(--color-success)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            </svg>
            <p
              style={{
                fontSize: 'var(--text-body)',
                fontWeight: 600,
                color: 'var(--color-success)',
                margin: 0,
              }}
            >
              提案なし ✓
            </p>
            <p
              style={{
                fontSize: 'var(--text-footnote)',
                color: 'var(--color-foreground-secondary)',
                margin: 0,
              }}
            >
              文章に問題は見つかりませんでした
            </p>
          </div>
        ) : (
          <>
            <Tabs
              variant="pill"
              aria-label="提案カテゴリ"
              activeTab={activeTab}
              onChange={(id) => setActiveTab(id as SuggestionType)}
              tabs={SUGGESTION_TABS.map((t) => ({
                id: t.id,
                label: t.label,
                badge: byType(t.id).length > 0 ? byType(t.id).length : undefined,
              }))}
            />

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-3)',
                marginTop: 'var(--space-4)',
              }}
            >
              {activeSuggestions.length === 0 ? (
                <p
                  style={{
                    fontSize: 'var(--text-footnote)',
                    color: 'var(--color-foreground-tertiary)',
                    textAlign: 'center',
                    padding: 'var(--space-6) 0',
                    margin: 0,
                  }}
                >
                  このカテゴリの提案はありません
                </p>
              ) : (
                activeSuggestions.map((s) => <SuggestionCard key={s.id} suggestion={s} />)
              )}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
