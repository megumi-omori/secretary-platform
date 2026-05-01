'use client'

import React, { forwardRef, useState, useId } from 'react'

export type InputType = 'text' | 'email' | 'password' | 'number' | 'search'

export interface InputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type'> {
  type?: InputType
  label?: string
  placeholder?: string
  error?: string
  hint?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
}

const SearchIcon = () => (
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
    <path d="m21 21-4.35-4.35" />
  </svg>
)

const EyeIcon = () => (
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
    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
    <circle cx="12" cy="12" r="3" />
  </svg>
)

const EyeOffIcon = () => (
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
    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
    <line x1="2" x2="22" y1="2" y2="22" />
  </svg>
)

export const Input = forwardRef<HTMLInputElement, InputProps>(
  (
    {
      type = 'text',
      label,
      placeholder,
      error,
      hint,
      leftIcon,
      rightIcon,
      disabled,
      id: externalId,
      style,
      onFocus,
      onBlur,
      ...props
    },
    ref
  ) => {
    const autoId = useId()
    const id = externalId ?? autoId
    const hintId = `${id}-hint`
    const errorId = `${id}-error`

    const [focused, setFocused] = React.useState(false)
    const [showPassword, setShowPassword] = useState(false)

    const isPassword = type === 'password'
    const isSearch = type === 'search'
    const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type

    const hasLeftIcon = isSearch || !!leftIcon
    const hasRightIcon = isPassword || !!rightIcon

    const containerStyle: React.CSSProperties = {
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      gap: 'var(--space-1)',
    }

    const wrapperStyle: React.CSSProperties = {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
    }

    const inputStyle: React.CSSProperties = {
      width: '100%',
      backgroundColor: 'var(--color-surface)',
      color: 'var(--color-foreground)',
      fontSize: 'var(--text-body)',
      paddingTop: 'var(--space-3)',
      paddingBottom: 'var(--space-3)',
      paddingLeft: hasLeftIcon ? 'calc(var(--space-4) + 16px + var(--space-2))' : 'var(--space-4)',
      paddingRight: hasRightIcon ? 'calc(var(--space-4) + 16px + var(--space-2))' : 'var(--space-4)',
      border: `1px solid ${error ? 'var(--color-destructive)' : focused ? 'var(--color-primary)' : 'var(--color-border)'}`,
      borderRadius: 'var(--radius-lg)',
      outline: 'none',
      boxShadow: focused
        ? error
          ? '0 0 0 3px hsla(0, 100%, 64%, 0.25)'
          : 'var(--shadow-focus)'
        : 'none',
      transition: `border-color var(--duration-fast) var(--ease-apple),
                   box-shadow var(--duration-fast) var(--ease-apple)`,
      opacity: disabled ? 0.5 : 1,
      cursor: disabled ? 'not-allowed' : 'text',
      ...style,
    }

    const iconStyle: React.CSSProperties = {
      position: 'absolute',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: focused ? 'var(--color-primary)' : 'var(--color-foreground-tertiary)',
      pointerEvents: 'none',
      transition: 'color var(--duration-fast) var(--ease-apple)',
    }

    return (
      <div style={containerStyle}>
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

        <div style={wrapperStyle}>
          {/* Left icon */}
          {hasLeftIcon && (
            <span
              aria-hidden="true"
              style={{ ...iconStyle, left: 'var(--space-4)' }}
            >
              {isSearch ? <SearchIcon /> : leftIcon}
            </span>
          )}

          <input
            ref={ref}
            id={id}
            type={resolvedType}
            placeholder={placeholder}
            disabled={disabled}
            aria-invalid={!!error}
            aria-describedby={
              [error ? errorId : null, hint ? hintId : null]
                .filter(Boolean)
                .join(' ') || undefined
            }
            style={inputStyle}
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

          {/* Right icon */}
          {isPassword ? (
            <button
              type="button"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((v) => !v)}
              style={{
                position: 'absolute',
                right: 'var(--space-4)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--color-foreground-tertiary)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
                transition: 'color var(--duration-fast) var(--ease-apple)',
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLElement).style.color = 'var(--color-foreground)'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLElement).style.color = 'var(--color-foreground-tertiary)'
              }}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          ) : (
            hasRightIcon && (
              <span
                aria-hidden="true"
                style={{ ...iconStyle, right: 'var(--space-4)' }}
              >
                {rightIcon}
              </span>
            )
          )}
        </div>

        {/* Error message */}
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

        {/* Hint text */}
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

Input.displayName = 'Input'
