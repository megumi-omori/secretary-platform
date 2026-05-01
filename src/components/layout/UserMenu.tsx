'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import Link from 'next/link'

export interface UserMenuProps {
  userName?: string
  userEmail?: string
}

export function UserMenu({ userName = 'ユーザー', userEmail = '' }: UserMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)

  const initials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const close = useCallback(() => setIsOpen(false), [])

  // Close on outside click
  useEffect(() => {
    if (!isOpen) return

    function handleClick(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        close()
      }
    }

    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [isOpen, close])

  // Close on ESC
  useEffect(() => {
    if (!isOpen) return

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        close()
        triggerRef.current?.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, close])

  return (
    <div ref={menuRef} style={{ position: 'relative' }}>
      <button
        ref={triggerRef}
        type="button"
        aria-label="ユーザーメニューを開く"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        style={{
          width: '36px',
          height: '36px',
          borderRadius: 'var(--radius-full)',
          backgroundColor: 'var(--color-primary)',
          color: 'hsl(0, 0%, 100%)',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 'var(--text-footnote)',
          fontWeight: 700,
          flexShrink: 0,
          transition: `opacity var(--duration-fast) var(--ease-apple),
                       box-shadow var(--duration-fast) var(--ease-apple)`,
          boxShadow: isOpen ? 'var(--shadow-focus)' : 'none',
        }}
      >
        {initials}
      </button>

      {isOpen && (
        <div
          role="menu"
          aria-label="ユーザーメニュー"
          style={{
            position: 'absolute',
            top: 'calc(100% + var(--space-2))',
            right: 0,
            width: '220px',
            backgroundColor: 'var(--color-surface-elevated)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-xl)',
            boxShadow: 'var(--shadow-elevation-3)',
            overflow: 'hidden',
            zIndex: 100,
            animation: 'scale-in var(--duration-normal) var(--ease-spring) both',
          }}
        >
          {/* User info header */}
          <div
            style={{
              padding: 'var(--space-4)',
              borderBottom: '1px solid var(--color-separator)',
            }}
          >
            <p
              style={{
                fontSize: 'var(--text-subheadline)',
                fontWeight: 600,
                color: 'var(--color-foreground)',
                margin: 0,
              }}
            >
              {userName}
            </p>
            {userEmail && (
              <p
                style={{
                  fontSize: 'var(--text-caption-1)',
                  color: 'var(--color-foreground-tertiary)',
                  margin: 0,
                  marginTop: 'var(--space-1)',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                }}
              >
                {userEmail}
              </p>
            )}
          </div>

          {/* Menu items */}
          <div style={{ padding: 'var(--space-2)' }}>
            <MenuLink
              href="/dashboard/profile"
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                  <circle cx="12" cy="7" r="4" />
                </svg>
              }
              label="プロフィール設定"
              onClick={close}
            />
            <MenuLink
              href="/dashboard/settings"
              icon={
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
                </svg>
              }
              label="設定"
              onClick={close}
            />

            {/* Separator */}
            <hr
              style={{
                border: 'none',
                borderTop: '1px solid var(--color-separator)',
                margin: 'var(--space-2) 0',
              }}
            />

            {/* Logout */}
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                close()
                // Logout action placeholder
              }}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-3)',
                width: '100%',
                padding: 'var(--space-2) var(--space-3)',
                borderRadius: 'var(--radius-md)',
                fontSize: 'var(--text-subheadline)',
                fontWeight: 400,
                color: 'var(--color-destructive)',
                backgroundColor: 'transparent',
                border: 'none',
                cursor: 'pointer',
                textAlign: 'left',
                transition: `background-color var(--duration-fast) var(--ease-apple)`,
              }}
              onMouseEnter={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.backgroundColor =
                  'color-mix(in srgb, var(--color-destructive) 10%, transparent)'
              }}
              onMouseLeave={(e) => {
                ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = 'transparent'
              }}
            >
              <span aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
              </span>
              ログアウト
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

// ── MenuLink helper ───────────────────────────────────────────────────────────

interface MenuLinkProps {
  href: string
  icon: React.ReactNode
  label: string
  onClick?: () => void
}

function MenuLink({ href, icon, label, onClick }: MenuLinkProps) {
  return (
    <Link
      href={href}
      role="menuitem"
      onClick={onClick}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 'var(--space-3)',
        padding: 'var(--space-2) var(--space-3)',
        borderRadius: 'var(--radius-md)',
        fontSize: 'var(--text-subheadline)',
        fontWeight: 400,
        color: 'var(--color-foreground)',
        textDecoration: 'none',
        transition: `background-color var(--duration-fast) var(--ease-apple)`,
      }}
      onMouseEnter={(e) => {
        ;(e.currentTarget as HTMLAnchorElement).style.backgroundColor =
          'var(--color-surface-overlay)'
      }}
      onMouseLeave={(e) => {
        ;(e.currentTarget as HTMLAnchorElement).style.backgroundColor = 'transparent'
      }}
    >
      <span aria-hidden="true" style={{ display: 'inline-flex', alignItems: 'center', color: 'var(--color-foreground-secondary)' }}>
        {icon}
      </span>
      {label}
    </Link>
  )
}
