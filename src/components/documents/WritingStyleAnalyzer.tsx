'use client'

import React from 'react'
import { Spinner } from '@/components/ui'
import type { WritingStyleData } from '@/types/document'

interface WritingStyleAnalyzerProps {
  style: WritingStyleData | null
  loading: boolean
}

function formatDate(iso: string): string {
  return new Date(iso).toLocaleString('ja-JP', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function WritingStyleAnalyzer({ style, loading }: WritingStyleAnalyzerProps) {
  if (loading) {
    return (
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 'var(--space-6)',
        }}
      >
        <Spinner size="md" aria-label="文体情報を読み込み中" />
      </div>
    )
  }

  if (!style) {
    return (
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 'var(--space-3)',
          padding: 'var(--space-6)',
          textAlign: 'center',
        }}
      >
        <svg
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="var(--color-foreground-tertiary)"
          strokeWidth="1"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M12 20h9" />
          <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4Z" />
        </svg>
        <div>
          <p
            style={{
              fontSize: 'var(--text-footnote)',
              fontWeight: 500,
              color: 'var(--color-foreground-secondary)',
              margin: '0 0 var(--space-1)',
            }}
          >
            まだ文体が学習されていません
          </p>
          <p
            style={{
              fontSize: 'var(--text-caption-2)',
              color: 'var(--color-foreground-tertiary)',
              margin: 0,
            }}
          >
            校正結果画面から文章を学習させると
            <br />
            あなたの文体に合わせた校正が可能になります
          </p>
        </div>
      </div>
    )
  }

  const formality = style.formalityLevel

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-5)' }}>
      {/* Sample count */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)' }}
        >
          学習サンプル数
        </span>
        <span
          style={{
            fontSize: 'var(--text-subheadline)',
            fontWeight: 700,
            color: 'var(--color-foreground)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {style.sampleCount.toLocaleString()}件
        </span>
      </div>

      {/* Formality gauge */}
      <div>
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
            }}
          >
            フォーマリティ
          </span>
          {formality !== null && (
            <span
              style={{
                fontSize: 'var(--text-caption-1)',
                color: 'var(--color-foreground-secondary)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {formality >= 70 ? 'フォーマル' : formality >= 40 ? 'ニュートラル' : 'カジュアル'}
            </span>
          )}
        </div>

        {formality !== null ? (
          <>
            <div
              style={{
                height: '8px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-border)',
                overflow: 'hidden',
                position: 'relative',
              }}
              role="meter"
              aria-valuenow={formality}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label={`フォーマリティ ${formality}%`}
            >
              <div
                style={{
                  height: '100%',
                  width: `${formality}%`,
                  background:
                    'linear-gradient(90deg, var(--color-primary), color-mix(in srgb, var(--color-primary) 60%, var(--color-success)))',
                  borderRadius: 'var(--radius-full)',
                  transition: 'width var(--duration-slow) var(--ease-apple)',
                }}
              />
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 'var(--space-1)',
              }}
            >
              <span
                style={{
                  fontSize: 'var(--text-caption-2)',
                  color: 'var(--color-foreground-tertiary)',
                }}
              >
                カジュアル
              </span>
              <span
                style={{
                  fontSize: 'var(--text-caption-2)',
                  color: 'var(--color-foreground-tertiary)',
                }}
              >
                フォーマル
              </span>
            </div>
          </>
        ) : (
          <p
            style={{
              fontSize: 'var(--text-caption-2)',
              color: 'var(--color-foreground-tertiary)',
              margin: 0,
            }}
          >
            データなし
          </p>
        )}
      </div>

      {/* Average sentence length */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span
          style={{ fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)' }}
        >
          平均文長
        </span>
        <span
          style={{
            fontSize: 'var(--text-footnote)',
            color: 'var(--color-foreground)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {style.averageSentenceLength !== null
            ? `${style.averageSentenceLength.toFixed(1)}文字`
            : '—'}
        </span>
      </div>

      {/* Last updated */}
      <p
        style={{
          fontSize: 'var(--text-caption-2)',
          color: 'var(--color-foreground-tertiary)',
          margin: 0,
          textAlign: 'right',
        }}
      >
        最終更新: {formatDate(style.updatedAt)}
      </p>
    </div>
  )
}
