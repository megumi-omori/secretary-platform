'use client'

import React from 'react'
import type { Source } from '@/types/research'

interface SourcesListProps {
  sources: Source[]
}

function LinkIcon() {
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
      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
    </svg>
  )
}

function ExternalLinkIcon() {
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
      <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
      <polyline points="15 3 21 3 21 9" />
      <line x1="10" y1="14" x2="21" y2="3" />
    </svg>
  )
}

function CalendarIcon() {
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
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function getDomain(url: string): string {
  try {
    const { hostname } = new URL(url)
    return hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

function formatPublishedDate(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    if (isNaN(date.getTime())) return dateStr
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  } catch {
    return dateStr
  }
}

export function SourcesList({ sources }: SourcesListProps) {
  const displayedSources = sources.slice(0, 10)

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
            backgroundColor: 'color-mix(in srgb, var(--color-accent) 15%, transparent)',
            color: 'var(--color-accent)',
            flexShrink: 0,
          }}
        >
          <LinkIcon />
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
          参考文献
        </h3>
        {displayedSources.length > 0 && (
          <span
            style={{
              fontSize: 'var(--text-caption-1)',
              fontWeight: 600,
              color: 'var(--color-foreground-tertiary)',
              backgroundColor: 'var(--color-surface-elevated)',
              border: '1px solid var(--color-border)',
              borderRadius: 'var(--radius-full)',
              padding: 'var(--space-1) var(--space-2)',
            }}
          >
            {displayedSources.length}件
          </span>
        )}
      </div>

      {displayedSources.length === 0 ? (
        <div
          style={{
            padding: 'var(--space-6)',
            textAlign: 'center',
            color: 'var(--color-foreground-tertiary)',
            fontSize: 'var(--text-body)',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-xl)',
          }}
        >
          出典情報がありません
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-3)',
          }}
        >
          {displayedSources.map((source, index) => (
            <div
              key={index}
              style={{
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
                borderRadius: 'var(--radius-xl)',
                padding: 'var(--space-4) var(--space-5)',
                display: 'flex',
                flexDirection: 'column',
                gap: 'var(--space-2)',
              }}
            >
              {/* Title row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  gap: 'var(--space-3)',
                }}
              >
                <p
                  style={{
                    fontSize: 'var(--text-subheadline)',
                    fontWeight: 600,
                    color: 'var(--color-foreground)',
                    margin: 0,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    flex: 1,
                    minWidth: 0,
                    letterSpacing: 'var(--tracking-subheadline)',
                  }}
                  title={source.title}
                >
                  {source.title}
                </p>

                {/* Number badge */}
                <span
                  style={{
                    fontSize: 'var(--text-caption-2)',
                    fontWeight: 600,
                    color: 'var(--color-foreground-tertiary)',
                    backgroundColor: 'var(--color-surface-elevated)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-full)',
                    padding: '2px var(--space-2)',
                    flexShrink: 0,
                  }}
                >
                  {index + 1}
                </span>
              </div>

              {/* URL + date row */}
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-4)',
                  flexWrap: 'wrap',
                }}
              >
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 'var(--space-1)',
                    fontSize: 'var(--text-footnote)',
                    color: 'var(--color-primary)',
                    textDecoration: 'none',
                    transition: 'color var(--duration-fast) var(--ease-apple)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary-hover)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--color-primary)'
                  }}
                >
                  {getDomain(source.url)}
                  <ExternalLinkIcon />
                </a>

                {source.publishedDate && (
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 'var(--space-1)',
                      color: 'var(--color-foreground-tertiary)',
                    }}
                  >
                    <CalendarIcon />
                    <span style={{ fontSize: 'var(--text-caption-1)' }}>
                      {formatPublishedDate(source.publishedDate)}
                    </span>
                  </div>
                )}
              </div>

              {/* Excerpt */}
              {source.excerpt && (
                <p
                  style={{
                    fontSize: 'var(--text-footnote)',
                    color: 'var(--color-foreground-secondary)',
                    margin: 0,
                    lineHeight: 'var(--leading-footnote)',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}
                >
                  {source.excerpt}
                </p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
