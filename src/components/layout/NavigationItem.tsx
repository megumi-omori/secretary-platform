'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

export interface NavigationItemProps {
  href: string
  icon: React.ReactNode
  label: string
  badge?: number
}

export function NavigationItem({ href, icon, label, badge }: NavigationItemProps) {
  const pathname = usePathname()
  const isActive = href === '/dashboard'
    ? pathname === '/dashboard'
    : pathname.startsWith(href)
  return (
    <Link
      href={href}
      aria-current={isActive ? 'page' : undefined}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        padding: 'var(--space-2) var(--space-3)',
        borderRadius: 'var(--radius-md)',
        fontSize: 'var(--text-subheadline)',
        fontWeight: isActive ? 600 : 400,
        color: isActive ? 'var(--color-foreground)' : 'var(--color-foreground-secondary)',
        backgroundColor: isActive ? 'var(--color-surface-elevated)' : 'transparent',
        borderLeft: isActive ? '2px solid var(--color-primary)' : '2px solid transparent',
        textDecoration: 'none',
        transition: `background-color var(--duration-fast) var(--ease-apple),
                     color var(--duration-fast) var(--ease-apple)`,
        position: 'relative',
        userSelect: 'none',
      }}
      onMouseEnter={(e) => {
        if (!isActive) {
          ;(e.currentTarget as HTMLAnchorElement).style.backgroundColor =
            'var(--color-surface-elevated)'
          ;(e.currentTarget as HTMLAnchorElement).style.color = 'var(--color-foreground)'
        }
      }}
      onMouseLeave={(e) => {
        if (!isActive) {
          ;(e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'transparent'
          ;(e.currentTarget as HTMLAnchorElement).style.color =
            'var(--color-foreground-secondary)'
        }
      }}
    >
      <span
        aria-hidden="true"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          flexShrink: 0,
          color: isActive ? 'var(--color-primary)' : 'inherit',
        }}
      >
        {icon}
      </span>
      <span style={{ flex: 1, minWidth: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        {label}
      </span>
      {badge !== undefined && badge > 0 && (
        <span
          aria-label={`${badge}件`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            minWidth: '18px',
            height: '18px',
            padding: '0 var(--space-1)',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'var(--color-primary)',
            color: 'hsl(0, 0%, 100%)',
            fontSize: 'var(--text-caption-2)',
            fontWeight: 700,
            lineHeight: 1,
            flexShrink: 0,
          }}
        >
          {badge > 99 ? '99+' : badge}
        </span>
      )}
    </Link>
  )
}
