'use client'

import React from 'react'

export type SpinnerSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl'
export type SpinnerVariant = 'primary' | 'white' | 'muted'

export interface SpinnerProps {
  size?: SpinnerSize
  variant?: SpinnerVariant
  className?: string
  style?: React.CSSProperties
  'aria-label'?: string
}

const sizeMap: Record<SpinnerSize, { dimension: string; strokeWidth: number }> = {
  xs: { dimension: '12px', strokeWidth: 1.5 },
  sm: { dimension: '16px', strokeWidth: 2 },
  md: { dimension: '24px', strokeWidth: 2.5 },
  lg: { dimension: '32px', strokeWidth: 3 },
  xl: { dimension: '48px', strokeWidth: 3.5 },
}

const colorMap: Record<SpinnerVariant, string> = {
  primary: 'var(--color-primary)',
  white: 'hsl(0, 0%, 100%)',
  muted: 'var(--color-muted-foreground)',
}

export function Spinner({
  size = 'md',
  variant = 'primary',
  className,
  style,
  'aria-label': ariaLabel = 'Loading',
}: SpinnerProps) {
  const { dimension, strokeWidth } = sizeMap[size]
  const color = colorMap[variant]

  return (
    <svg
      width={dimension}
      height={dimension}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="status"
      aria-label={ariaLabel}
      aria-live="polite"
      className={className}
      style={{
        flexShrink: 0,
        animation: 'spin 0.8s linear infinite',
        ...style,
      }}
    >
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
      <circle
        cx="12"
        cy="12"
        r="10"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeOpacity="0.25"
      />
      <path
        d="M12 2a10 10 0 0 1 10 10"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
    </svg>
  )
}
