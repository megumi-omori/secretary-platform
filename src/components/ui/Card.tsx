'use client'

import React, { forwardRef } from 'react'

export type CardElevation = 1 | 2 | 3 | 4

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  hoverable?: boolean
  clickable?: boolean
  elevated?: CardElevation
  children?: React.ReactNode
}

export interface CardHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

export interface CardTitleProps extends React.HTMLAttributes<HTMLHeadingElement> {
  children?: React.ReactNode
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
}

export interface CardDescriptionProps extends React.HTMLAttributes<HTMLParagraphElement> {
  children?: React.ReactNode
}

export interface CardContentProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

export interface CardFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}

const elevationShadowMap: Record<CardElevation, string> = {
  1: 'var(--shadow-elevation-1)',
  2: 'var(--shadow-elevation-2)',
  3: 'var(--shadow-elevation-3)',
  4: 'var(--shadow-elevation-4)',
}

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ hoverable = false, clickable = false, elevated = 1, children, style, ...props }, ref) => {
    const [hovered, setHovered] = React.useState(false)

    const cardStyle: React.CSSProperties = {
      backgroundColor: 'var(--color-surface)',
      border: '1px solid var(--color-border)',
      borderRadius: 'var(--radius-2xl)',
      boxShadow: hovered && (hoverable || clickable)
        ? `${elevationShadowMap[Math.min(elevated + 1, 4) as CardElevation]}, var(--shadow-inner-glow)`
        : `${elevationShadowMap[elevated]}, var(--shadow-inner-glow)`,
      transform: hovered && (hoverable || clickable) ? 'translateY(-2px)' : 'translateY(0)',
      transition: `box-shadow var(--duration-normal) var(--ease-apple),
                   transform var(--duration-normal) var(--ease-apple)`,
      cursor: clickable ? 'pointer' : 'default',
      overflow: 'hidden',
      ...style,
    }

    return (
      <div
        ref={ref}
        role={clickable ? 'button' : undefined}
        tabIndex={clickable ? 0 : undefined}
        style={cardStyle}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onKeyDown={
          clickable
            ? (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  ;(props as React.HTMLAttributes<HTMLDivElement>).onClick?.(
                    e as unknown as React.MouseEvent<HTMLDivElement>
                  )
                }
              }
            : undefined
        }
        {...props}
      >
        {children}
      </div>
    )
  }
)

Card.displayName = 'Card'

export const CardHeader = forwardRef<HTMLDivElement, CardHeaderProps>(
  ({ children, style, ...props }, ref) => (
    <div
      ref={ref}
      style={{
        padding: 'var(--space-6)',
        paddingBottom: 0,
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-1)',
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  )
)
CardHeader.displayName = 'CardHeader'

export const CardTitle = forwardRef<HTMLHeadingElement, CardTitleProps>(
  ({ children, as: Tag = 'h3', style, ...props }, ref) => (
    <Tag
      ref={ref}
      style={{
        fontSize: 'var(--text-headline)',
        fontWeight: 600,
        letterSpacing: 'var(--tracking-headline)',
        color: 'var(--color-foreground)',
        lineHeight: 'var(--leading-headline)',
        margin: 0,
        ...style,
      }}
      {...(props as React.HTMLAttributes<HTMLHeadingElement>)}
    >
      {children}
    </Tag>
  )
)
CardTitle.displayName = 'CardTitle'

export const CardDescription = forwardRef<HTMLParagraphElement, CardDescriptionProps>(
  ({ children, style, ...props }, ref) => (
    <p
      ref={ref}
      style={{
        fontSize: 'var(--text-footnote)',
        color: 'var(--color-foreground-secondary)',
        lineHeight: 'var(--leading-footnote)',
        margin: 0,
        ...style,
      }}
      {...props}
    >
      {children}
    </p>
  )
)
CardDescription.displayName = 'CardDescription'

export const CardContent = forwardRef<HTMLDivElement, CardContentProps>(
  ({ children, style, ...props }, ref) => (
    <div
      ref={ref}
      style={{
        padding: 'var(--space-6)',
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  )
)
CardContent.displayName = 'CardContent'

export const CardFooter = forwardRef<HTMLDivElement, CardFooterProps>(
  ({ children, style, ...props }, ref) => (
    <div
      ref={ref}
      style={{
        padding: 'var(--space-6)',
        paddingTop: 0,
        display: 'flex',
        alignItems: 'center',
        borderTop: '1px solid var(--color-border-subtle)',
        marginTop: 'var(--space-4)',
        ...style,
      }}
      {...props}
    >
      {children}
    </div>
  )
)
CardFooter.displayName = 'CardFooter'
