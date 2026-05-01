'use client'

import React, { useState } from 'react'
import type { DocumentType } from '@/types/document'

interface DocumentTypeSelectorProps {
  value: DocumentType
  onChange: (v: DocumentType) => void
}

const TYPES: { value: DocumentType; label: string; description: string; icon: React.ReactNode }[] =
  [
    {
      value: 'email',
      label: 'メール',
      description: 'ビジネスメール・連絡',
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <rect width="20" height="16" x="2" y="4" rx="2" />
          <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
        </svg>
      ),
    },
    {
      value: 'report',
      label: '報告書',
      description: '業務・調査レポート',
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
          <path d="M14 2v4a2 2 0 0 0 2 2h4" />
          <path d="M10 9H8M16 13H8M16 17H8" />
        </svg>
      ),
    },
    {
      value: 'proposal',
      label: '提案書',
      description: '企画・提案ドキュメント',
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M9.5 2A2.5 2.5 0 0 1 12 4.5v15a2.5 2.5 0 0 1-4.96.44 2.5 2.5 0 0 1-2.96-3.08 3 3 0 0 1-.34-5.58 2.5 2.5 0 0 1 1.32-4.24 2.5 2.5 0 0 1 4.44-1.04Z" />
          <path d="M14.5 2A2.5 2.5 0 0 0 12 4.5v15a2.5 2.5 0 0 0 4.96.44 2.5 2.5 0 0 0 2.96-3.08 3 3 0 0 0 .34-5.58 2.5 2.5 0 0 0-1.32-4.24 2.5 2.5 0 0 0-4.44-1.04Z" />
        </svg>
      ),
    },
    {
      value: 'general',
      label: '一般',
      description: 'その他の文章',
      icon: (
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 7V4h16v3" />
          <path d="M9 20h6" />
          <path d="M12 4v16" />
        </svg>
      ),
    },
  ]

export function DocumentTypeSelector({ value, onChange }: DocumentTypeSelectorProps) {
  const [hoveredType, setHoveredType] = useState<DocumentType | null>(null)

  return (
    <fieldset style={{ border: 'none', margin: 0, padding: 0 }}>
      <legend
        style={{
          fontSize: 'var(--text-footnote)',
          fontWeight: 600,
          color: 'var(--color-foreground-secondary)',
          textTransform: 'uppercase',
          letterSpacing: '0.06em',
          marginBottom: 'var(--space-3)',
        }}
      >
        文書タイプ
      </legend>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 'var(--space-3)',
        }}
      >
        {TYPES.map((t) => {
          const isSelected = value === t.value
          const isHovered = hoveredType === t.value

          return (
            <label
              key={t.value}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-4) var(--space-3)',
                borderRadius: 'var(--radius-xl)',
                border: isSelected
                  ? '2px solid var(--color-primary)'
                  : '2px solid var(--color-border)',
                backgroundColor: isSelected
                  ? 'color-mix(in srgb, var(--color-primary) 8%, var(--color-surface))'
                  : isHovered
                    ? 'var(--color-surface)'
                    : 'var(--color-surface)',
                cursor: 'pointer',
                transition: `border-color var(--duration-fast) var(--ease-apple),
                             background-color var(--duration-fast) var(--ease-apple),
                             box-shadow var(--duration-fast) var(--ease-apple)`,
                boxShadow: isSelected
                  ? 'var(--shadow-elevation-2)'
                  : isHovered
                    ? 'var(--shadow-elevation-1)'
                    : 'none',
                transform: isHovered && !isSelected ? 'translateY(-1px)' : 'translateY(0)',
                userSelect: 'none',
              }}
              onMouseEnter={() => setHoveredType(t.value)}
              onMouseLeave={() => setHoveredType(null)}
            >
              <input
                type="radio"
                name="documentType"
                value={t.value}
                checked={isSelected}
                onChange={() => onChange(t.value)}
                style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}
                aria-label={t.label}
              />
              <span
                style={{
                  color: isSelected ? 'var(--color-primary)' : 'var(--color-foreground-secondary)',
                  display: 'flex',
                  alignItems: 'center',
                  transition: 'color var(--duration-fast) var(--ease-apple)',
                }}
              >
                {t.icon}
              </span>
              <span
                style={{
                  fontSize: 'var(--text-footnote)',
                  fontWeight: isSelected ? 600 : 500,
                  color: isSelected ? 'var(--color-primary)' : 'var(--color-foreground)',
                  transition: 'color var(--duration-fast) var(--ease-apple)',
                }}
              >
                {t.label}
              </span>
              <span
                style={{
                  fontSize: 'var(--text-caption-2)',
                  color: 'var(--color-foreground-tertiary)',
                  textAlign: 'center',
                  lineHeight: 1.3,
                }}
              >
                {t.description}
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}
