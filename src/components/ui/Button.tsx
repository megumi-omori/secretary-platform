'use client'

import React, { forwardRef } from 'react'
import { Spinner } from './Spinner'

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'destructive'
export type ButtonSize = 'sm' | 'md' | 'lg'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant
  size?: ButtonSize
  loading?: boolean
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  children?: React.ReactNode
}

const variantStyles: Record<ButtonVariant, React.CSSProperties> = {
  primary: {
    backgroundColor: 'var(--color-primary)',
    color: 'hsl(0, 0%, 100%)',
    border: '1px solid transparent',
  },
  secondary: {
    backgroundColor: 'var(--color-surface-elevated)',
    color: 'var(--color-foreground)',
    border: '1px solid var(--color-border)',
  },
  outline: {
    backgroundColor: 'transparent',
    color: 'var(--color-primary)',
    border: '1px solid var(--color-primary)',
  },
  ghost: {
    backgroundColor: 'transparent',
    color: 'var(--color-foreground)',
    border: '1px solid transparent',
  },
  destructive: {
    backgroundColor: 'var(--color-destructive)',
    color: 'hsl(0, 0%, 100%)',
    border: '1px solid transparent',
  },
}

const sizeStyles: Record<ButtonSize, React.CSSProperties> = {
  sm: {
    fontSize: 'var(--text-footnote)',
    padding: 'var(--space-2) var(--space-4)',
    gap: 'var(--space-1)',
    minHeight: '32px',
  },
  md: {
    fontSize: 'var(--text-subheadline)',
    padding: 'var(--space-3) var(--space-5)',
    gap: 'var(--space-2)',
    minHeight: '40px',
  },
  lg: {
    fontSize: 'var(--text-body)',
    padding: 'var(--space-4) var(--space-6)',
    gap: 'var(--space-2)',
    minHeight: '48px',
  },
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      disabled = false,
      leftIcon,
      rightIcon,
      children,
      style,
      onMouseEnter,
      onMouseLeave,
      onMouseDown,
      onMouseUp,
      ...props
    },
    ref
  ) => {
    const [hovered, setHovered] = React.useState(false)
    const [pressed, setPressed] = React.useState(false)

    const isDisabled = disabled || loading

    const hoverStyles: Record<ButtonVariant, React.CSSProperties> = {
      primary: {
        backgroundColor: 'var(--color-primary-hover)',
        transform: pressed ? 'translateY(0) scale(0.98)' : 'translateY(-1px)',
        boxShadow: pressed ? 'none' : 'var(--shadow-elevation-2)',
      },
      secondary: {
        backgroundColor: 'var(--color-surface-overlay)',
        transform: pressed ? 'translateY(0) scale(0.98)' : 'translateY(-1px)',
      },
      outline: {
        backgroundColor: 'color-mix(in srgb, var(--color-primary) 10%, transparent)',
        transform: pressed ? 'translateY(0) scale(0.98)' : 'translateY(-1px)',
      },
      ghost: {
        backgroundColor: 'var(--color-surface-elevated)',
        transform: pressed ? 'translateY(0) scale(0.98)' : 'translateY(-1px)',
      },
      destructive: {
        backgroundColor: 'var(--color-destructive-hover)',
        transform: pressed ? 'translateY(0) scale(0.98)' : 'translateY(-1px)',
        boxShadow: pressed ? 'none' : 'var(--shadow-elevation-2)',
      },
    }

    const baseStyle: React.CSSProperties = {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontWeight: 600,
      letterSpacing: 'var(--tracking-subheadline)',
      borderRadius: 'var(--radius-full)',
      cursor: isDisabled ? 'not-allowed' : 'pointer',
      opacity: isDisabled ? 0.5 : 1,
      transition: `background-color var(--duration-fast) var(--ease-apple),
                   transform var(--duration-fast) var(--ease-apple),
                   box-shadow var(--duration-fast) var(--ease-apple),
                   opacity var(--duration-fast) var(--ease-apple)`,
      userSelect: 'none',
      whiteSpace: 'nowrap',
      position: 'relative',
      boxShadow: 'var(--shadow-inner-glow)',
      ...variantStyles[variant],
      ...sizeStyles[size],
      ...(hovered && !isDisabled ? hoverStyles[variant] : {}),
      ...style,
    }

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        aria-disabled={isDisabled}
        aria-busy={loading}
        style={baseStyle}
        onMouseEnter={(e) => {
          setHovered(true)
          onMouseEnter?.(e)
        }}
        onMouseLeave={(e) => {
          setHovered(false)
          setPressed(false)
          onMouseLeave?.(e)
        }}
        onMouseDown={(e) => {
          setPressed(true)
          onMouseDown?.(e)
        }}
        onMouseUp={(e) => {
          setPressed(false)
          onMouseUp?.(e)
        }}
        {...props}
      >
        {loading ? (
          <>
            <Spinner
              size="sm"
              variant={variant === 'primary' || variant === 'destructive' ? 'white' : 'primary'}
            />
            {children && (
              <span style={{ opacity: 0.7 }}>{children}</span>
            )}
          </>
        ) : (
          <>
            {leftIcon && (
              <span
                aria-hidden="true"
                style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}
              >
                {leftIcon}
              </span>
            )}
            {children}
            {rightIcon && (
              <span
                aria-hidden="true"
                style={{ display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}
              >
                {rightIcon}
              </span>
            )}
          </>
        )}
      </button>
    )
  }
)

Button.displayName = 'Button'
