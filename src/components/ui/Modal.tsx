'use client'

import React, { useEffect, useCallback, useId } from 'react'
import ReactDOM from 'react-dom'

export type ModalSize = 'sm' | 'md' | 'lg' | 'full'

export interface ModalProps {
  isOpen: boolean
  onClose: () => void
  title?: string
  description?: string
  size?: ModalSize
  children?: React.ReactNode
  /** Hide the default header area */
  hideHeader?: boolean
}

const sizeStyles: Record<ModalSize, React.CSSProperties> = {
  sm: { maxWidth: '400px', width: '100%' },
  md: { maxWidth: '560px', width: '100%' },
  lg: { maxWidth: '768px', width: '100%' },
  full: { maxWidth: '100%', width: '100%', height: '100%', borderRadius: 0, margin: 0 },
}

export function Modal({
  isOpen,
  onClose,
  title,
  description,
  size = 'md',
  children,
  hideHeader = false,
}: ModalProps) {
  const titleId = useId()
  const descId = useId()
  const [mounted, setMounted] = React.useState(false)
  const [visible, setVisible] = React.useState(false)

  // Mount to DOM only on client
  useEffect(() => {
    setMounted(true)
  }, [])

  // Animate in/out
  useEffect(() => {
    if (isOpen) {
      setVisible(true)
    } else {
      const timer = setTimeout(() => setVisible(false), 300)
      return () => clearTimeout(timer)
    }
  }, [isOpen])

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    },
    [onClose]
  )

  useEffect(() => {
    if (isOpen) {
      document.addEventListener('keydown', handleKeyDown)
      // Prevent body scroll
      document.body.style.overflow = 'hidden'
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = ''
    }
  }, [isOpen, handleKeyDown])

  if (!mounted || !visible) return null

  const dialogStyle: React.CSSProperties = {
    backgroundColor: 'var(--color-surface)',
    border: '1px solid var(--color-border)',
    borderRadius: size === 'full' ? 0 : 'var(--radius-2xl)',
    boxShadow: 'var(--shadow-elevation-4)',
    padding: 0,
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    maxHeight: size === 'full' ? '100%' : 'calc(100vh - 64px)',
    overflow: 'hidden',
    animation: isOpen
      ? 'modal-scale-in var(--duration-normal) var(--ease-spring) both'
      : 'modal-scale-out var(--duration-normal) var(--ease-apple) both',
    ...sizeStyles[size],
  }

  const overlayStyle: React.CSSProperties = {
    position: 'fixed',
    inset: 0,
    zIndex: 50,
    display: 'flex',
    alignItems: size === 'full' ? 'stretch' : 'center',
    justifyContent: 'center',
    padding: size === 'full' ? 0 : 'var(--space-4)',
    backgroundColor: isOpen
      ? 'hsla(0, 0%, 0%, 0.6)'
      : 'hsla(0, 0%, 0%, 0)',
    backdropFilter: 'blur(4px)',
    WebkitBackdropFilter: 'blur(4px)',
    transition: 'background-color var(--duration-normal) var(--ease-apple)',
    animation: isOpen
      ? 'overlay-fade-in var(--duration-normal) var(--ease-apple) both'
      : 'overlay-fade-out var(--duration-normal) var(--ease-apple) both',
  }

  const content = (
    <>
      <style>{`
        @keyframes modal-scale-in {
          0% { opacity: 0; transform: scale(0.94) translateY(8px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes modal-scale-out {
          0% { opacity: 1; transform: scale(1) translateY(0); }
          100% { opacity: 0; transform: scale(0.94) translateY(8px); }
        }
        @keyframes overlay-fade-in {
          0% { opacity: 0; }
          100% { opacity: 1; }
        }
        @keyframes overlay-fade-out {
          0% { opacity: 1; }
          100% { opacity: 0; }
        }
      `}</style>
      <div
        role="presentation"
        style={overlayStyle}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={description ? descId : undefined}
          style={dialogStyle}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          {!hideHeader && (title || description) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                padding: 'var(--space-6)',
                paddingBottom: 'var(--space-4)',
                borderBottom: '1px solid var(--color-border-subtle)',
                flexShrink: 0,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                {title && (
                  <h2
                    id={titleId}
                    style={{
                      fontSize: 'var(--text-title-3)',
                      fontWeight: 700,
                      letterSpacing: 'var(--tracking-title-3)',
                      color: 'var(--color-foreground)',
                      margin: 0,
                    }}
                  >
                    {title}
                  </h2>
                )}
                {description && (
                  <p
                    id={descId}
                    style={{
                      fontSize: 'var(--text-footnote)',
                      color: 'var(--color-foreground-secondary)',
                      marginTop: 'var(--space-1)',
                      margin: `var(--space-1) 0 0`,
                    }}
                  >
                    {description}
                  </p>
                )}
              </div>

              {/* Close button */}
              <button
                type="button"
                aria-label="Close dialog"
                onClick={onClose}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '28px',
                  height: '28px',
                  borderRadius: 'var(--radius-full)',
                  background: 'var(--color-surface-elevated)',
                  border: '1px solid var(--color-border)',
                  color: 'var(--color-foreground-secondary)',
                  cursor: 'pointer',
                  flexShrink: 0,
                  marginLeft: 'var(--space-3)',
                  transition: `background-color var(--duration-fast) var(--ease-apple),
                               color var(--duration-fast) var(--ease-apple)`,
                }}
                onMouseEnter={(e) => {
                  ;(e.currentTarget as HTMLButtonElement).style.backgroundColor =
                    'var(--color-surface-overlay)'
                  ;(e.currentTarget as HTMLButtonElement).style.color =
                    'var(--color-foreground)'
                }}
                onMouseLeave={(e) => {
                  ;(e.currentTarget as HTMLButtonElement).style.backgroundColor =
                    'var(--color-surface-elevated)'
                  ;(e.currentTarget as HTMLButtonElement).style.color =
                    'var(--color-foreground-secondary)'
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
            </div>
          )}

          {/* Body */}
          <div
            style={{
              overflowY: 'auto',
              flex: 1,
              padding: hideHeader ? 'var(--space-6)' : 'var(--space-6)',
            }}
          >
            {children}
          </div>
        </div>
      </div>
    </>
  )

  return ReactDOM.createPortal(content, document.body)
}
