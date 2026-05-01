'use client'

import React, { useState } from 'react'

export type AlertVariant = 'info' | 'success' | 'warning' | 'error'

export interface AlertProps {
  variant?: AlertVariant
  title?: string
  message: string
  dismissible?: boolean
  onDismiss?: () => void
  className?: string
  style?: React.CSSProperties
}

const variantConfig: Record<
  AlertVariant,
  {
    accentColor: string
    bgColor: string
    titleColor: string
    textColor: string
    iconColor: string
    icon: React.ReactNode
  }
> = {
  info: {
    accentColor: 'var(--color-primary)',
    bgColor: 'color-mix(in srgb, var(--color-primary) 8%, var(--color-surface))',
    titleColor: 'var(--color-primary)',
    textColor: 'var(--color-foreground-secondary)',
    iconColor: 'var(--color-primary)',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4M12 8h.01" />
      </svg>
    ),
  },
  success: {
    accentColor: 'var(--color-success)',
    bgColor: 'color-mix(in srgb, var(--color-success) 8%, var(--color-surface))',
    titleColor: 'var(--color-success)',
    textColor: 'var(--color-foreground-secondary)',
    iconColor: 'var(--color-success)',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
        <polyline points="22 4 12 14.01 9 11.01" />
      </svg>
    ),
  },
  warning: {
    accentColor: 'var(--color-warning)',
    bgColor: 'color-mix(in srgb, var(--color-warning) 8%, var(--color-surface))',
    titleColor: 'var(--color-warning)',
    textColor: 'var(--color-foreground-secondary)',
    iconColor: 'var(--color-warning)',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
        <path d="M12 9v4M12 17h.01" />
      </svg>
    ),
  },
  error: {
    accentColor: 'var(--color-destructive)',
    bgColor: 'color-mix(in srgb, var(--color-destructive) 8%, var(--color-surface))',
    titleColor: 'var(--color-destructive)',
    textColor: 'var(--color-foreground-secondary)',
    iconColor: 'var(--color-destructive)',
    icon: (
      <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="10" />
        <path d="m15 9-6 6M9 9l6 6" />
      </svg>
    ),
  },
}

export function Alert({
  variant = 'info',
  title,
  message,
  dismissible = false,
  onDismiss,
  style,
}: AlertProps) {
  const [dismissed, setDismissed] = useState(false)
  const [hiding, setHiding] = useState(false)

  const config = variantConfig[variant]

  const handleDismiss = () => {
    setHiding(true)
    setTimeout(() => {
      setDismissed(true)
      onDismiss?.()
    }, 220)
  }

  if (dismissed) return null

  return (
    <div
      role="alert"
      aria-live="polite"
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 'var(--space-3)',
        padding: 'var(--space-4)',
        borderRadius: 'var(--radius-lg)',
        backgroundColor: config.bgColor,
        border: '1px solid var(--color-border)',
        borderLeft: `3px solid ${config.accentColor}`,
        animation: hiding
          ? 'alert-fade-out 220ms var(--ease-apple) both'
          : 'alert-fade-in 220ms var(--ease-apple) both',
        ...style,
      }}
    >
      <style>{`
        @keyframes alert-fade-in {
          from { opacity: 0; transform: translateY(-4px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes alert-fade-out {
          from { opacity: 1; transform: translateY(0); }
          to { opacity: 0; transform: translateY(-4px); }
        }
      `}</style>

      {/* Icon */}
      <span
        aria-hidden="true"
        style={{
          color: config.iconColor,
          flexShrink: 0,
          marginTop: '1px',
          display: 'flex',
          alignItems: 'center',
        }}
      >
        {config.icon}
      </span>

      {/* Content */}
      <div style={{ flex: 1, minWidth: 0 }}>
        {title && (
          <p
            style={{
              fontSize: 'var(--text-subheadline)',
              fontWeight: 600,
              color: config.titleColor,
              letterSpacing: 'var(--tracking-subheadline)',
              marginBottom: 'var(--space-1)',
            }}
          >
            {title}
          </p>
        )}
        <p
          style={{
            fontSize: 'var(--text-footnote)',
            color: config.textColor,
            lineHeight: 'var(--leading-footnote)',
          }}
        >
          {message}
        </p>
      </div>

      {/* Dismiss button */}
      {dismissible && (
        <button
          type="button"
          aria-label="Dismiss alert"
          onClick={handleDismiss}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            width: '20px',
            height: '20px',
            borderRadius: 'var(--radius-full)',
            background: 'transparent',
            border: 'none',
            color: 'var(--color-foreground-tertiary)',
            cursor: 'pointer',
            padding: 0,
            transition: 'color var(--duration-fast) var(--ease-apple)',
          }}
          onMouseEnter={(e) => {
            ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--color-foreground)'
          }}
          onMouseLeave={(e) => {
            ;(e.currentTarget as HTMLButtonElement).style.color = 'var(--color-foreground-tertiary)'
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
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  )
}
