'use client'

import React from 'react'

interface ResearchProgressProps {
  query: string
}

const STEPS = [
  {
    label: 'プロンプト最適化',
    description: 'クエリを最適化中...',
  },
  {
    label: 'Web検索実行',
    description: '最新情報を収集中...',
  },
  {
    label: 'レポート生成',
    description: '結果をまとめています...',
  },
]

function SparkleIcon() {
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
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  )
}

export function ResearchProgress({ query }: ResearchProgressProps) {
  return (
    <div
      role="status"
      aria-label="リサーチ処理中"
      aria-live="polite"
      style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--space-8)',
        padding: 'var(--space-12) var(--space-8)',
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-2xl)',
        boxShadow: 'var(--shadow-elevation-2)',
      }}
    >
      {/* Animated icon */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '64px',
          height: '64px',
          borderRadius: 'var(--radius-2xl)',
          backgroundColor: 'color-mix(in srgb, var(--color-primary) 15%, transparent)',
          color: 'var(--color-primary)',
          animation: 'pulse-glow 2s ease-in-out infinite',
        }}
      >
        <style>{`
          @keyframes pulse-glow {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.7; transform: scale(1.05); }
          }
          @keyframes step-pulse {
            0%, 100% { opacity: 0.5; }
            50% { opacity: 1; }
          }
        `}</style>
        <SparkleIcon />
      </div>

      {/* Query being researched */}
      <div style={{ textAlign: 'center', maxWidth: '480px' }}>
        <p
          style={{
            fontSize: 'var(--text-headline)',
            fontWeight: 600,
            color: 'var(--color-foreground)',
            margin: '0 0 var(--space-2) 0',
            letterSpacing: 'var(--tracking-headline)',
          }}
        >
          リサーチ中...
        </p>
        <p
          style={{
            fontSize: 'var(--text-callout)',
            color: 'var(--color-foreground-secondary)',
            margin: 0,
            lineHeight: 'var(--leading-callout)',
          }}
        >
          「{query}」をリサーチ中...
        </p>
      </div>

      {/* Processing steps */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-3)',
          width: '100%',
          maxWidth: '400px',
        }}
      >
        {STEPS.map((step, index) => (
          <div
            key={index}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-4)',
              padding: 'var(--space-4)',
              backgroundColor: 'var(--color-surface-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-xl)',
              animation: `step-pulse ${1.5 + index * 0.3}s ease-in-out infinite`,
              animationDelay: `${index * 0.2}s`,
            }}
          >
            {/* Step number indicator */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '32px',
                height: '32px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'color-mix(in srgb, var(--color-primary) 20%, transparent)',
                color: 'var(--color-primary)',
                fontSize: 'var(--text-caption-1)',
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {index + 1}
            </div>

            <div style={{ flex: 1, minWidth: 0 }}>
              <p
                style={{
                  fontSize: 'var(--text-subheadline)',
                  fontWeight: 600,
                  color: 'var(--color-foreground)',
                  margin: '0 0 var(--space-1) 0',
                  letterSpacing: 'var(--tracking-subheadline)',
                }}
              >
                {step.label}
              </p>
              <p
                style={{
                  fontSize: 'var(--text-footnote)',
                  color: 'var(--color-foreground-tertiary)',
                  margin: 0,
                }}
              >
                {step.description}
              </p>
            </div>

            {/* Animated dot indicator */}
            <div
              style={{
                width: '8px',
                height: '8px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary)',
                flexShrink: 0,
                animation: `step-pulse ${1.2 + index * 0.4}s ease-in-out infinite`,
                animationDelay: `${index * 0.3}s`,
              }}
            />
          </div>
        ))}
      </div>
    </div>
  )
}
