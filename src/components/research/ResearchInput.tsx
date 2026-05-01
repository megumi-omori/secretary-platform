'use client'

import React, { useState, useRef } from 'react'
import { Button, Spinner } from '@/components/ui'

interface ResearchInputProps {
  onSearch: (query: string) => void
  loading: boolean
}

function SearchIcon() {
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
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}

export function ResearchInput({ onSearch, loading }: ResearchInputProps) {
  const [query, setQuery] = useState('')
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  const canSubmit = !loading && query.trim().length > 0

  function handleSubmit() {
    if (!canSubmit) return
    onSearch(query.trim())
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      handleSubmit()
    }
  }

  return (
    <div
      style={{
        backgroundColor: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 'var(--radius-2xl)',
        boxShadow: 'var(--shadow-elevation-1)',
        padding: 'var(--space-6)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)',
      }}
    >
      <label
        htmlFor="research-query"
        style={{
          fontSize: 'var(--text-subheadline)',
          fontWeight: 600,
          color: 'var(--color-foreground)',
          letterSpacing: 'var(--tracking-subheadline)',
        }}
      >
        リサーチクエリ
      </label>

      <textarea
        ref={textareaRef}
        id="research-query"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="例: 2024年のAI市場動向、最新のReactフレームワーク比較、など"
        disabled={loading}
        rows={4}
        aria-label="リサーチクエリを入力"
        style={{
          width: '100%',
          boxSizing: 'border-box',
          backgroundColor: 'var(--color-surface-elevated)',
          color: 'var(--color-foreground)',
          fontSize: 'var(--text-body)',
          lineHeight: 'var(--leading-body)',
          padding: 'var(--space-4)',
          border: '1px solid var(--color-border)',
          borderRadius: 'var(--radius-xl)',
          outline: 'none',
          resize: 'vertical',
          fontFamily: 'inherit',
          transition:
            'border-color var(--duration-fast) var(--ease-apple), box-shadow var(--duration-fast) var(--ease-apple)',
          opacity: loading ? 0.6 : 1,
        }}
        onFocus={(e) => {
          e.currentTarget.style.borderColor = 'var(--color-primary)'
          e.currentTarget.style.boxShadow = 'var(--shadow-focus)'
        }}
        onBlur={(e) => {
          e.currentTarget.style.borderColor = 'var(--color-border)'
          e.currentTarget.style.boxShadow = 'none'
        }}
      />

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
        }}
      >
        <p
          style={{
            fontSize: 'var(--text-caption-1)',
            color: 'var(--color-foreground-tertiary)',
            margin: 0,
          }}
        >
          Cmd/Ctrl + Enter で送信
        </p>

        <Button
          variant="primary"
          size="md"
          disabled={!canSubmit}
          onClick={handleSubmit}
          aria-label="リサーチを開始する"
          leftIcon={loading ? <Spinner size="sm" variant="white" /> : <SearchIcon />}
        >
          リサーチを開始
        </Button>
      </div>
    </div>
  )
}
