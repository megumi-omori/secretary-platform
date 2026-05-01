'use client'

import React, { useRef } from 'react'
import { Button } from '@/components/ui'

interface DocumentEditorProps {
  value: string
  onChange: (v: string) => void
  applyUserStyle: boolean
  onApplyUserStyleChange: (v: boolean) => void
  onSubmit: () => void
  loading: boolean
  charLimit?: number
}

export function DocumentEditor({
  value,
  onChange,
  applyUserStyle,
  onApplyUserStyleChange,
  onSubmit,
  loading,
  charLimit = 5000,
}: DocumentEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const charCount = value.length
  const isOverLimit = charCount > charLimit
  const isEmpty = charCount === 0

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    // Submit on Cmd+Enter / Ctrl+Enter
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault()
      if (!isEmpty && !isOverLimit && !loading) onSubmit()
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
      {/* Textarea container */}
      <div style={{ position: 'relative' }}>
        <textarea
          ref={textareaRef}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="校正したい文章をここに入力してください..."
          aria-label="校正する文章"
          rows={12}
          style={{
            width: '100%',
            resize: 'vertical',
            padding: 'var(--space-4)',
            paddingBottom: 'var(--space-8)',
            borderRadius: 'var(--radius-xl)',
            border: isOverLimit
              ? '1.5px solid var(--color-destructive)'
              : '1.5px solid var(--color-border)',
            backgroundColor: 'var(--color-surface)',
            color: 'var(--color-foreground)',
            fontSize: 'var(--text-body)',
            lineHeight: 1.6,
            fontFamily: 'inherit',
            outline: 'none',
            transition: 'border-color var(--duration-fast) var(--ease-apple)',
            boxSizing: 'border-box',
          }}
          onFocus={(e) => {
            e.currentTarget.style.borderColor = isOverLimit
              ? 'var(--color-destructive)'
              : 'var(--color-primary)'
            e.currentTarget.style.boxShadow = isOverLimit
              ? '0 0 0 3px color-mix(in srgb, var(--color-destructive) 15%, transparent)'
              : '0 0 0 3px color-mix(in srgb, var(--color-primary) 15%, transparent)'
          }}
          onBlur={(e) => {
            e.currentTarget.style.borderColor = isOverLimit
              ? 'var(--color-destructive)'
              : 'var(--color-border)'
            e.currentTarget.style.boxShadow = 'none'
          }}
        />
        {/* Character counter */}
        <span
          aria-live="polite"
          style={{
            position: 'absolute',
            right: 'var(--space-3)',
            bottom: 'var(--space-3)',
            fontSize: 'var(--text-caption-2)',
            color: isOverLimit ? 'var(--color-destructive)' : 'var(--color-foreground-tertiary)',
            fontVariantNumeric: 'tabular-nums',
          }}
        >
          {charCount.toLocaleString()} / {charLimit.toLocaleString()}
        </span>
      </div>

      {/* Controls row */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 'var(--space-4)',
          flexWrap: 'wrap',
        }}
      >
        {/* Left: checkbox + clear */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          <label
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              cursor: 'pointer',
              userSelect: 'none',
            }}
          >
            <input
              type="checkbox"
              checked={applyUserStyle}
              onChange={(e) => onApplyUserStyleChange(e.target.checked)}
              style={{
                width: '16px',
                height: '16px',
                accentColor: 'var(--color-primary)',
                cursor: 'pointer',
              }}
              aria-label="文体を学習して適用する"
            />
            <span
              style={{
                fontSize: 'var(--text-footnote)',
                color: 'var(--color-foreground-secondary)',
              }}
            >
              文体を学習して適用する
            </span>
          </label>

          <Button
            variant="ghost"
            size="sm"
            onClick={() => onChange('')}
            disabled={isEmpty || loading}
            aria-label="入力をクリア"
          >
            クリア
          </Button>
        </div>

        {/* Right: submit */}
        <Button
          variant="primary"
          size="md"
          onClick={onSubmit}
          loading={loading}
          disabled={isEmpty || isOverLimit}
          aria-label="文章を校正する"
        >
          {loading ? '校正中...' : '校正する'}
        </Button>
      </div>

      {isOverLimit && (
        <p
          role="alert"
          style={{
            fontSize: 'var(--text-caption-1)',
            color: 'var(--color-destructive)',
            margin: 0,
          }}
        >
          文字数が上限（{charLimit.toLocaleString()}文字）を超えています
        </p>
      )}
    </div>
  )
}
