'use client'

import React, { useState, useRef } from 'react'
import { signOut } from '@/lib/auth/auth'

// ── Icons ──────────────────────────────────────────────────────────────────────

function SearchIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="11" cy="11" r="8" />
      <line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  )
}

function LogOutIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  )
}

// ── Helpers ────────────────────────────────────────────────────────────────────

function getInitials(name?: string): string {
  if (!name) return '?'
  const parts = name.trim().split(/\s+/)
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase()
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase()
}

// ── Header ─────────────────────────────────────────────────────────────────────

export interface HeaderProps {
  onMenuClick?: () => void
  userName?: string
  userEmail?: string
}

export function Header({ userName, userEmail }: HeaderProps) {
  const initials = getInitials(userName)
  const firstName = userName?.trim().split(/\s+/)[0] ?? ''
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null)

  function openDropdown() {
    if (closeTimer.current) clearTimeout(closeTimer.current)
    setDropdownOpen(true)
  }

  // マウスが離れてから少し待ってから閉じる（ドロップダウンへの移動を許容）
  function scheduleClose() {
    closeTimer.current = setTimeout(() => setDropdownOpen(false), 120)
  }

  async function handleSignOut() {
    setDropdownOpen(false)
    await signOut()
    window.location.href = '/login'
  }

  return (
    <header
      role="banner"
      style={{
        height: '56px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'flex-end',
        padding: '0 var(--space-5)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        borderBottom: '1px solid var(--color-separator)',
        backgroundColor: 'hsla(0, 0%, 11%, 0.7)',
        backdropFilter: 'blur(var(--blur-md)) saturate(180%)',
        WebkitBackdropFilter: 'blur(var(--blur-md)) saturate(180%)',
        flexShrink: 0,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>

        {/* Search button */}
        <button
          type="button"
          aria-label="検索"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '36px',
            height: '36px',
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            color: 'var(--color-foreground-secondary)',
            transition: `background-color var(--duration-fast) var(--ease-apple),
                         color var(--duration-fast) var(--ease-apple)`,
          }}
          onMouseEnter={(e) => {
            const btn = e.currentTarget as HTMLButtonElement
            btn.style.backgroundColor = 'var(--color-surface-elevated)'
            btn.style.color = 'var(--color-foreground)'
          }}
          onMouseLeave={(e) => {
            const btn = e.currentTarget as HTMLButtonElement
            btn.style.backgroundColor = 'transparent'
            btn.style.color = 'var(--color-foreground-secondary)'
          }}
        >
          <SearchIcon />
        </button>

        {/* Account info + logout dropdown */}
        <div
          style={{ position: 'relative' }}
          onMouseEnter={openDropdown}
          onMouseLeave={scheduleClose}
        >
          {/* Account trigger */}
          <div
            role="button"
            aria-haspopup="menu"
            aria-expanded={dropdownOpen}
            aria-label="アカウントメニュー"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setDropdownOpen((v) => !v)}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-3)',
              cursor: 'pointer',
              padding: 'var(--space-1) var(--space-2)',
              borderRadius: 'var(--radius-md)',
              transition: `background-color var(--duration-fast) var(--ease-apple)`,
              backgroundColor: dropdownOpen ? 'var(--color-surface-elevated)' : 'transparent',
            }}
          >
            {/* Avatar */}
            <div
              aria-hidden="true"
              style={{
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-full)',
                backgroundColor: 'var(--color-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                fontSize: 'var(--text-footnote)',
                fontWeight: 700,
                color: '#fff',
                letterSpacing: '0.02em',
              }}
            >
              {initials}
            </div>

            {/* Name + email */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1px', lineHeight: 1.2 }}>
              <span
                style={{
                  fontSize: 'var(--text-footnote)',
                  fontWeight: 600,
                  color: 'var(--color-foreground)',
                  whiteSpace: 'nowrap',
                }}
              >
                {firstName} さん
              </span>
              <span
                className="hidden sm:block"
                style={{
                  fontSize: 'var(--text-caption-2)',
                  color: 'var(--color-foreground-tertiary)',
                  whiteSpace: 'nowrap',
                }}
              >
                {userEmail}
              </span>
            </div>
          </div>

          {/* Dropdown */}
          {dropdownOpen && (
            <div
              role="menu"
              onMouseEnter={openDropdown}
              onMouseLeave={scheduleClose}
              style={{
                position: 'absolute',
                top: 'calc(100% + var(--space-2))',
                right: 0,
                minWidth: '160px',
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-separator)',
                borderRadius: 'var(--radius-lg)',
                boxShadow: 'var(--shadow-elevation-3)',
                padding: 'var(--space-1)',
                zIndex: 100,
              }}
            >
              <button
                role="menuitem"
                type="button"
                onClick={handleSignOut}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 'var(--space-2)',
                  width: '100%',
                  padding: 'var(--space-2) var(--space-3)',
                  borderRadius: 'var(--radius-md)',
                  border: 'none',
                  backgroundColor: 'transparent',
                  color: 'var(--color-destructive)',
                  fontSize: 'var(--text-footnote)',
                  fontWeight: 500,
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
                <LogOutIcon />
                ログアウト
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
