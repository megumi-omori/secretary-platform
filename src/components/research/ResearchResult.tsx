'use client'

import React from 'react'
import type { ResearchDocument } from '@/types/research'

interface ResearchResultProps {
  document: ResearchDocument
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

function CalendarIcon() {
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
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function TextIcon() {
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
      <line x1="17" y1="10" x2="3" y2="10" />
      <line x1="21" y1="6" x2="3" y2="6" />
      <line x1="21" y1="14" x2="3" y2="14" />
      <line x1="17" y1="18" x2="3" y2="18" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="3"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function InfoIcon() {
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
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}

function TagIcon() {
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
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" />
      <line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  )
}

interface SectionProps {
  title: string
  icon: React.ReactNode
  accentColor: string
  children: React.ReactNode
}

function Section({ title, icon, accentColor, children }: SectionProps) {
  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-xl)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          padding: 'var(--space-4) var(--space-5)',
          borderBottom: '1px solid var(--color-separator)',
          backgroundColor: `color-mix(in srgb, ${accentColor} 5%, var(--color-surface))`,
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
            backgroundColor: `color-mix(in srgb, ${accentColor} 15%, transparent)`,
            color: accentColor,
            flexShrink: 0,
          }}
        >
          {icon}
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
          {title}
        </h3>
      </div>
      <div style={{ padding: 'var(--space-5)' }}>{children}</div>
    </div>
  )
}

export function ResearchResult({ document }: ResearchResultProps) {
  const { metadata, created_at } = document
  const { query, optimizedQuery, summary } = metadata

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header */}
      <div>
        <h2
          style={{
            fontSize: 'var(--text-title-2)',
            fontWeight: 700,
            color: 'var(--color-foreground)',
            margin: '0 0 var(--space-2) 0',
            letterSpacing: 'var(--tracking-title-2)',
            wordBreak: 'break-word',
            lineHeight: 'var(--leading-title-2)',
          }}
        >
          {query}
        </h2>

        {optimizedQuery && optimizedQuery !== query && (
          <p
            style={{
              fontSize: 'var(--text-footnote)',
              color: 'var(--color-foreground-tertiary)',
              margin: '0 0 var(--space-2) 0',
            }}
          >
            最適化クエリ: {optimizedQuery}
          </p>
        )}

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            color: 'var(--color-foreground-tertiary)',
          }}
        >
          <CalendarIcon />
          <span style={{ fontSize: 'var(--text-footnote)' }}>{formatDate(created_at)}</span>
        </div>
      </div>

      {/* Content sections */}
      {summary ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Overview */}
          <Section title="概要" icon={<TextIcon />} accentColor="var(--color-primary)">
            <p
              style={{
                fontSize: 'var(--text-body)',
                color: 'var(--color-foreground)',
                lineHeight: 'var(--leading-body)',
                margin: 0,
              }}
            >
              {summary.overview}
            </p>
          </Section>

          {/* Key Points */}
          <Section title="主要ポイント" icon={<CheckIcon />} accentColor="var(--color-success)">
            {summary.keyPoints.length > 0 ? (
              <ul
                style={{
                  listStyle: 'none',
                  margin: 0,
                  padding: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 'var(--space-3)',
                }}
              >
                {summary.keyPoints.map((point, i) => (
                  <li
                    key={i}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 'var(--space-3)',
                    }}
                  >
                    <span
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '20px',
                        height: '20px',
                        borderRadius: 'var(--radius-full)',
                        backgroundColor:
                          'color-mix(in srgb, var(--color-success) 15%, transparent)',
                        color: 'var(--color-success)',
                        flexShrink: 0,
                        marginTop: '2px',
                      }}
                    >
                      <CheckIcon />
                    </span>
                    <span
                      style={{
                        fontSize: 'var(--text-body)',
                        color: 'var(--color-foreground)',
                        lineHeight: 'var(--leading-body)',
                      }}
                    >
                      {point}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p
                style={{
                  fontSize: 'var(--text-body)',
                  color: 'var(--color-foreground-tertiary)',
                  margin: 0,
                }}
              >
                記録なし
              </p>
            )}
          </Section>

          {/* Details */}
          <Section title="詳細情報" icon={<InfoIcon />} accentColor="var(--color-warning)">
            <p
              style={{
                fontSize: 'var(--text-body)',
                color: 'var(--color-foreground)',
                lineHeight: 'var(--leading-body)',
                margin: 0,
                whiteSpace: 'pre-wrap',
              }}
            >
              {summary.details}
            </p>
          </Section>

          {/* Related Topics */}
          <Section
            title="関連トピック"
            icon={<TagIcon />}
            accentColor="var(--color-foreground-secondary)"
          >
            {summary.relatedTopics.length > 0 ? (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: 'var(--space-2)',
                }}
              >
                {summary.relatedTopics.map((topic, i) => (
                  <span
                    key={i}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      fontSize: 'var(--text-footnote)',
                      fontWeight: 500,
                      color: 'var(--color-foreground-secondary)',
                      backgroundColor: 'var(--color-surface-elevated)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-full)',
                      padding: 'var(--space-1) var(--space-3)',
                    }}
                  >
                    {topic}
                  </span>
                ))}
              </div>
            ) : (
              <p
                style={{
                  fontSize: 'var(--text-body)',
                  color: 'var(--color-foreground-tertiary)',
                  margin: 0,
                }}
              >
                関連トピックなし
              </p>
            )}
          </Section>
        </div>
      ) : (
        <div
          style={{
            padding: 'var(--space-8)',
            textAlign: 'center',
            color: 'var(--color-foreground-tertiary)',
            fontSize: 'var(--text-body)',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-xl)',
          }}
        >
          結果がありません
        </div>
      )}
    </div>
  )
}
