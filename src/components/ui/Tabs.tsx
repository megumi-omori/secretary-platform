'use client'

import React, { useRef, useEffect, useState } from 'react'

export type TabsVariant = 'underline' | 'pill'

export interface TabItem {
  id: string
  label: string
  icon?: React.ReactNode
  badge?: string | number
  disabled?: boolean
}

export interface TabsProps {
  tabs: TabItem[]
  activeTab: string
  onChange: (id: string) => void
  variant?: TabsVariant
  'aria-label'?: string
}

export function Tabs({
  tabs,
  activeTab,
  onChange,
  variant = 'underline',
  'aria-label': ariaLabel = 'Navigation tabs',
}: TabsProps) {
  const tabRefs = useRef<Map<string, HTMLButtonElement>>(new Map())
  const containerRef = useRef<HTMLDivElement>(null)

  const [indicator, setIndicator] = useState({ left: 0, width: 0 })

  // Compute indicator position
  useEffect(() => {
    const activeEl = tabRefs.current.get(activeTab)
    const containerEl = containerRef.current
    if (!activeEl || !containerEl) return

    const containerRect = containerEl.getBoundingClientRect()
    const elRect = activeEl.getBoundingClientRect()

    setIndicator({
      left: elRect.left - containerRect.left,
      width: elRect.width,
    })
  }, [activeTab, tabs])

  if (variant === 'pill') {
    return (
      <div
        role="tablist"
        aria-label={ariaLabel}
        ref={containerRef}
        style={{
          position: 'relative',
          display: 'inline-flex',
          alignItems: 'center',
          backgroundColor: 'var(--color-surface-elevated)',
          borderRadius: 'var(--radius-full)',
          padding: '3px',
          gap: 0,
        }}
      >
        {/* Sliding pill background */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '3px',
            height: 'calc(100% - 6px)',
            left: `${indicator.left}px`,
            width: `${indicator.width}px`,
            backgroundColor: 'var(--color-surface-overlay)',
            borderRadius: 'var(--radius-full)',
            boxShadow: 'var(--shadow-elevation-1)',
            transition: `left var(--duration-normal) var(--ease-spring),
                         width var(--duration-normal) var(--ease-spring)`,
          }}
        />

        {tabs.map((tab) => {
          const isActive = tab.id === activeTab
          return (
            <button
              key={tab.id}
              ref={(el) => {
                if (el) tabRefs.current.set(tab.id, el)
                else tabRefs.current.delete(tab.id)
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-disabled={tab.disabled}
              disabled={tab.disabled}
              onClick={() => !tab.disabled && onChange(tab.id)}
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-2) var(--space-4)',
                borderRadius: 'var(--radius-full)',
                fontSize: 'var(--text-subheadline)',
                fontWeight: isActive ? 600 : 400,
                color: isActive
                  ? 'var(--color-foreground)'
                  : tab.disabled
                    ? 'var(--color-foreground-tertiary)'
                    : 'var(--color-foreground-secondary)',
                background: 'none',
                border: 'none',
                cursor: tab.disabled ? 'not-allowed' : 'pointer',
                opacity: tab.disabled ? 0.4 : 1,
                transition: `color var(--duration-fast) var(--ease-apple),
                             font-weight var(--duration-fast) var(--ease-apple)`,
                whiteSpace: 'nowrap',
                zIndex: 1,
              }}
            >
              {tab.icon && (
                <span aria-hidden="true" style={{ display: 'flex', alignItems: 'center' }}>
                  {tab.icon}
                </span>
              )}
              {tab.label}
              {tab.badge !== undefined && (
                <span
                  aria-label={`${tab.badge} notifications`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: '18px',
                    height: '18px',
                    padding: '0 5px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: isActive
                      ? 'var(--color-primary)'
                      : 'var(--color-surface-overlay)',
                    color: isActive ? 'hsl(0, 0%, 100%)' : 'var(--color-foreground-secondary)',
                    fontSize: 'var(--text-caption-2)',
                    fontWeight: 600,
                    transition: `background-color var(--duration-fast) var(--ease-apple)`,
                  }}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>
    )
  }

  // Underline variant
  return (
    <div
      style={{
        borderBottom: '1px solid var(--color-separator)',
        position: 'relative',
      }}
    >
      <div
        role="tablist"
        aria-label={ariaLabel}
        ref={containerRef}
        style={{
          position: 'relative',
          display: 'flex',
          alignItems: 'stretch',
          gap: 0,
        }}
      >
        {/* Sliding underline indicator */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            bottom: '-1px',
            height: '2px',
            left: `${indicator.left}px`,
            width: `${indicator.width}px`,
            backgroundColor: 'var(--color-primary)',
            borderRadius: 'var(--radius-full)',
            transition: `left var(--duration-normal) var(--ease-spring),
                         width var(--duration-normal) var(--ease-spring)`,
          }}
        />

        {tabs.map((tab) => {
          const isActive = tab.id === activeTab
          return (
            <button
              key={tab.id}
              ref={(el) => {
                if (el) tabRefs.current.set(tab.id, el)
                else tabRefs.current.delete(tab.id)
              }}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-disabled={tab.disabled}
              disabled={tab.disabled}
              onClick={() => !tab.disabled && onChange(tab.id)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-3) var(--space-4)',
                fontSize: 'var(--text-subheadline)',
                fontWeight: isActive ? 600 : 400,
                color: isActive
                  ? 'var(--color-primary)'
                  : tab.disabled
                    ? 'var(--color-foreground-tertiary)'
                    : 'var(--color-foreground-secondary)',
                background: 'none',
                border: 'none',
                cursor: tab.disabled ? 'not-allowed' : 'pointer',
                opacity: tab.disabled ? 0.4 : 1,
                transition: `color var(--duration-fast) var(--ease-apple),
                             font-weight var(--duration-fast) var(--ease-apple)`,
                whiteSpace: 'nowrap',
                position: 'relative',
              }}
              onMouseEnter={(e) => {
                if (!isActive && !tab.disabled) {
                  ;(e.currentTarget as HTMLButtonElement).style.color =
                    'var(--color-foreground)'
                }
              }}
              onMouseLeave={(e) => {
                if (!isActive) {
                  ;(e.currentTarget as HTMLButtonElement).style.color = tab.disabled
                    ? 'var(--color-foreground-tertiary)'
                    : 'var(--color-foreground-secondary)'
                }
              }}
            >
              {tab.icon && (
                <span aria-hidden="true" style={{ display: 'flex', alignItems: 'center' }}>
                  {tab.icon}
                </span>
              )}
              {tab.label}
              {tab.badge !== undefined && (
                <span
                  aria-label={`${tab.badge} notifications`}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    minWidth: '18px',
                    height: '18px',
                    padding: '0 5px',
                    borderRadius: 'var(--radius-full)',
                    backgroundColor: isActive
                      ? 'color-mix(in srgb, var(--color-primary) 15%, transparent)'
                      : 'var(--color-surface-elevated)',
                    color: isActive ? 'var(--color-primary)' : 'var(--color-foreground-secondary)',
                    fontSize: 'var(--text-caption-2)',
                    fontWeight: 600,
                  }}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          )
        })}
      </div>
    </div>
  )
}
