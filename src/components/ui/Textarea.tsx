'use client'

import React, { forwardRef, useId, useRef, useEffect, useCallback } from 'react'

export interface TextareaProps
  extends Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, 'maxLength'> {
  label?: string
  placeholder?: string
  error?: string
  hint?: string
  maxLength?: number
  autoResize?: boolean
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      placeholder,
      error,
      hint,
      maxLength,
      autoResize = false,
      disabled,
      id: externalId,
      value,
      defaultValue,
      onChange,
      onFocus,
      onBlur,
      style,
      rows = 4,
      ...props
    },
    forwardedRef
  ) => {
    const autoId = useId()
    const id = externalId ?? autoId
    const hintId = `${id}-hint`
    const errorId = `${id}-error`

    const [focused, setFocused] = React.useState(false)
    const [charCount, setCharCount] = React.useState(
      typeof value === 'string'
        ? value.length
        : typeof defaultValue === 'string'
          ? defaultValue.length
          : 0
    )

    const internalRef = useRef<HTMLTextAreaElement>(null)

    // Merge refs
    const setRef = useCallback(
      (node: HTMLTextAreaElement | null) => {
        ;(internalRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = node
        if (typeof forwardedRef === 'function') {
          forwardedRef(node)
        } else if (forwardedRef) {
          ;(forwardedRef as React.MutableRefObject<HTMLTextAreaElement | null>).current = node
        }
      },
      [forwardedRef]
    )

    const adjustHeight = useCallback(() => {
      const el = internalRef.current
      if (!el || !autoResize) return
      el.style.height = 'auto'
      el.style.height = `${el.scrollHeight}px`
    }, [autoResize])

    useEffect(() => {
      adjustHeight()
    }, [value, adjustHeight])

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      setCharCount(e.target.value.length)
      adjustHeight()
      onChange?.(e)
    }

    const atLimit = maxLength !== undefined && charCount >= maxLength
    const nearLimit = maxLength !== undefined && charCount >= maxLength * 0.85

    const textareaStyle: React.CSSProperties = {
      width: '100%',
      backgroundColor: 'var(--color-surface)',
      color: 'var(--color-foreground)',
      fontSize: 'var(--text-body)',
      padding: 'var(--space-3) var(--space-4)',
      border: `1px solid ${error ? 'var(--color-destructive)' : focused ? 'var(--color-primary)' : 'var(--color-border)'}`,
      borderRadius: 'var(--radius-lg)',
      outline: 'none',
      resize: autoResize ? 'none' : 'vertical',
      minHeight: autoResize ? '80px' : undefined,
      boxShadow: focused
        ? error
          ? '0 0 0 3px hsla(0, 100%, 64%, 0.25)'
          : 'var(--shadow-focus)'
        : 'none',
      transition: `border-color var(--duration-fast) var(--ease-apple),
                   box-shadow var(--duration-fast) var(--ease-apple)`,
      opacity: disabled ? 0.5 : 1,
      cursor: disabled ? 'not-allowed' : 'text',
      lineHeight: 'var(--leading-body)',
      fontFamily: 'inherit',
      overflow: autoResize ? 'hidden' : 'auto',
      ...style,
    }

    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', width: '100%' }}>
        {label && (
          <label
            htmlFor={id}
            style={{
              fontSize: 'var(--text-subheadline)',
              fontWeight: 600,
              color: 'var(--color-foreground)',
              letterSpacing: 'var(--tracking-subheadline)',
            }}
          >
            {label}
          </label>
        )}

        <div style={{ position: 'relative' }}>
          <textarea
            ref={setRef}
            id={id}
            placeholder={placeholder}
            disabled={disabled}
            rows={rows}
            value={value}
            defaultValue={defaultValue}
            maxLength={maxLength}
            aria-invalid={!!error}
            aria-describedby={
              [error ? errorId : null, hint ? hintId : null]
                .filter(Boolean)
                .join(' ') || undefined
            }
            style={textareaStyle}
            onChange={handleChange}
            onFocus={(e) => {
              setFocused(true)
              onFocus?.(e)
            }}
            onBlur={(e) => {
              setFocused(false)
              onBlur?.(e)
            }}
            {...props}
          />

          {/* Character counter */}
          {maxLength !== undefined && (
            <div
              aria-live="polite"
              aria-atomic="true"
              style={{
                position: 'absolute',
                bottom: 'var(--space-2)',
                right: 'var(--space-3)',
                fontSize: 'var(--text-caption-1)',
                color: atLimit
                  ? 'var(--color-destructive)'
                  : nearLimit
                    ? 'var(--color-warning)'
                    : 'var(--color-foreground-tertiary)',
                pointerEvents: 'none',
                transition: 'color var(--duration-fast) var(--ease-apple)',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {charCount}/{maxLength}
            </div>
          )}
        </div>

        {/* Error */}
        {error && (
          <p
            id={errorId}
            role="alert"
            style={{
              fontSize: 'var(--text-footnote)',
              color: 'var(--color-destructive)',
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-1)',
            }}
          >
            <svg
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            {error}
          </p>
        )}

        {/* Hint */}
        {hint && !error && (
          <p
            id={hintId}
            style={{
              fontSize: 'var(--text-footnote)',
              color: 'var(--color-foreground-tertiary)',
            }}
          >
            {hint}
          </p>
        )}
      </div>
    )
  }
)

Textarea.displayName = 'Textarea'
