'use client'

import React from 'react'

export type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'outline'
export type BadgeSize = 'sm' | 'md' | 'lg'

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant
  size?: BadgeSize
  removable?: boolean
  onRemove?: () => void
  children?: React.ReactNode
}

const variantStyles: Record<BadgeVariant, React.CSSProperties> = {
  default: {
    backgroundColor: 'var(--color-surface-elevated)',
    color: 'var(--color-foreground-secondary)',
    border: '1px solid var(--color-border)',
  },
  primary: {
    backgroundColor: 'color-mix(in srgb, var(--color-primary) 15%, transparent)',
    color: 'var(--color-primary)',
    border: '1px solid color-mix(in srgb, var(--color-primary) 30%, transparent)',
  },
  success: {
    backgroundColor: 'color-mix(in srgb, var(--color-success) 15%, transparent)',
    color: 'var(--color-success)',
    border: '1px solid color-mix(in srgb, var(--color-success) 30%, transparent)',
  },
  warning: {
    backgroundColor: 'color-mix(in srgb, var(--color-warning) 15%, transparent)',
    color: 'var(--color-warning)',
    border: '1px solid color-mix(in srgb, var(--color-warning) 30%, transparent)',
  },
  error: {
    backgroundColor: 'color-mix(in srgb, var(--color-destructive) 15%, transparent)',
    color: 'var(--color-destructive)',
    border: '1px solid color-mix(in srgb, var(--color-destructive) 30%, transparent)',
  },
  outline: {
    backgroundColor: 'transparent',
    color: 'var(--color-foreground)',
    border: '1px solid var(--color-border)',
  },
}

const sizeStyles: Record<BadgeSize, React.CSSProperties> = {
  sm: {
    fontSize: 'var(--text-caption-2)',
    padding: '1px var(--space-2)',
    gap: 'var(--space-1)',
    minHeight: '18px',
  },
  md: {
    fontSize: 'var(--text-caption-1)',
    padding: 'calc(var(--space-1) * 0.75) var(--space-2)',
    gap: 'var(--space-1)',
    minHeight: '22px',
  },
  lg: {
    fontSize: 'var(--text-footnote)',
    padding: 'var(--space-1) var(--space-3)',
    gap: 'var(--space-2)',
    minHeight: '28px',
  },
}

export function Badge({
  variant = 'default',
  size = 'md',
  removable = false,
  onRemove,
  children,
  style,
  ...props
}: BadgeProps) {
  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    fontWeight: 600,
    letterSpacing: 'var(--tracking-caption-1)',
    borderRadius: 'var(--radius-full)',
    lineHeight: 1,
    whiteSpace: 'nowrap',
    ...variantStyles[variant],
    ...sizeStyles[size],
    ...style,
  }

  return (
    <span style={baseStyle} {...props}>
      {children}
      {removable && (
        <button
          type="button"
          aria-label={`Remove ${typeof children === 'string' ? children : 'badge'}`}
          onClick={(e) => {
            e.stopPropagation()
            onRemove?.()
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginLeft: '2px',
            marginRight: '-2px',
            padding: 0,
            background: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'inherit',
            opacity: 0.7,
            borderRadius: 'var(--radius-full)',
            transition: 'opacity var(--duration-fast) var(--ease-apple)',
            lineHeight: 1,
            flexShrink: 0,
          }}
          onMouseEnter={(e) => {
            ;(e.currentTarget as HTMLButtonElement).style.opacity = '1'
          }}
          onMouseLeave={(e) => {
            ;(e.currentTarget as HTMLButtonElement).style.opacity = '0.7'
          }}
        >
          <svg
            width={size === 'sm' ? 8 : size === 'lg' ? 12 : 10}
            height={size === 'sm' ? 8 : size === 'lg' ? 12 : 10}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </button>
      )}
    </span>
  )
}
