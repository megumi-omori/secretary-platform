'use client'

import React, { useState, useRef, useEffect, useId, useCallback } from 'react'

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export interface SelectProps {
  options: SelectOption[]
  value?: string | string[]
  onChange?: (value: string | string[]) => void
  placeholder?: string
  label?: string
  error?: string
  multiple?: boolean
  disabled?: boolean
  id?: string
}

const ChevronDownIcon = ({ open }: { open: boolean }) => (
  <svg
    width="16"
    height="16"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    style={{
      transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
      transition: 'transform var(--duration-fast) var(--ease-apple)',
      flexShrink: 0,
    }}
  >
    <path d="m6 9 6 6 6-6" />
  </svg>
)

const SearchIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.35-4.35" />
  </svg>
)

const CheckIcon = () => (
  <svg
    width="14"
    height="14"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <polyline points="20 6 9 17 4 12" />
  </svg>
)

export function Select({
  options,
  value,
  onChange,
  placeholder = 'Select an option...',
  label,
  error,
  multiple = false,
  disabled = false,
  id: externalId,
}: SelectProps) {
  const autoId = useId()
  const id = externalId ?? autoId
  const errorId = `${id}-error`
  const listboxId = `${id}-listbox`

  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const [focused, setFocused] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const searchRef = useRef<HTMLInputElement>(null)

  const selectedValues = multiple
    ? (Array.isArray(value) ? value : value ? [value] : [])
    : value
      ? [value as string]
      : []

  const filteredOptions = options.filter((opt) =>
    opt.label.toLowerCase().includes(search.toLowerCase())
  )

  const getDisplayValue = () => {
    if (selectedValues.length === 0) return placeholder
    if (multiple) {
      if (selectedValues.length === 1) {
        return options.find((o) => o.value === selectedValues[0])?.label ?? ''
      }
      return `${selectedValues.length} selected`
    }
    return options.find((o) => o.value === selectedValues[0])?.label ?? placeholder
  }

  const handleToggle = () => {
    if (disabled) return
    setOpen((v) => !v)
  }

  const handleSelect = useCallback(
    (optValue: string) => {
      if (multiple) {
        const current = Array.isArray(value) ? value : value ? [value] : []
        const next = current.includes(optValue)
          ? current.filter((v) => v !== optValue)
          : [...current, optValue]
        onChange?.(next)
      } else {
        onChange?.(optValue)
        setOpen(false)
        setSearch('')
      }
    },
    [multiple, value, onChange]
  )

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  // Focus search when opened
  useEffect(() => {
    if (open && searchRef.current) {
      setTimeout(() => searchRef.current?.focus(), 50)
    }
  }, [open])

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) {
        setOpen(false)
        setSearch('')
      }
    }
    document.addEventListener('keydown', handler)
    return () => document.removeEventListener('keydown', handler)
  }, [open])

  const triggerStyle: React.CSSProperties = {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 'var(--space-2)',
    backgroundColor: 'var(--color-surface)',
    color: selectedValues.length > 0 ? 'var(--color-foreground)' : 'var(--color-foreground-tertiary)',
    fontSize: 'var(--text-body)',
    padding: 'var(--space-3) var(--space-4)',
    border: `1px solid ${error ? 'var(--color-destructive)' : focused || open ? 'var(--color-primary)' : 'var(--color-border)'}`,
    borderRadius: 'var(--radius-lg)',
    cursor: disabled ? 'not-allowed' : 'pointer',
    opacity: disabled ? 0.5 : 1,
    boxShadow: (focused || open)
      ? error
        ? '0 0 0 3px hsla(0, 100%, 64%, 0.25)'
        : 'var(--shadow-focus)'
      : 'none',
    transition: `border-color var(--duration-fast) var(--ease-apple),
                 box-shadow var(--duration-fast) var(--ease-apple)`,
    textAlign: 'left',
    outline: 'none',
    minHeight: '44px',
  }

  const dropdownStyle: React.CSSProperties = {
    position: 'absolute',
    top: 'calc(100% + var(--space-1))',
    left: 0,
    right: 0,
    zIndex: 20,
    backgroundColor: 'var(--color-surface-elevated)',
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-elevation-3)',
    overflow: 'hidden',
    animation: 'dropdown-in 150ms var(--ease-spring) both',
  }

  return (
    <div
      style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-1)', width: '100%' }}
    >
      <style>{`
        @keyframes dropdown-in {
          from { opacity: 0; transform: translateY(-6px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>

      {label && (
        <label
          htmlFor={id}
          style={{
            fontSize: 'var(--text-subheadline)',
            fontWeight: 600,
            color: 'var(--color-foreground)',
            letterSpacing: 'var(--tracking-subheadline)',
          }}
        >
          {label}
        </label>
      )}

      <div ref={containerRef} style={{ position: 'relative' }}>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-haspopup="listbox"
          aria-controls={listboxId}
          aria-disabled={disabled}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          disabled={disabled}
          style={triggerStyle}
          onClick={handleToggle}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
        >
          <span
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              flex: 1,
            }}
          >
            {getDisplayValue()}
          </span>
          <ChevronDownIcon open={open} />
        </button>

        {open && (
          <div
            id={listboxId}
            style={dropdownStyle}
            role="listbox"
            aria-multiselectable={multiple}
          >
            {/* Search */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: 'var(--space-2) var(--space-3)',
                borderBottom: '1px solid var(--color-border-subtle)',
                color: 'var(--color-foreground-tertiary)',
              }}
            >
              <SearchIcon />
              <input
                ref={searchRef}
                type="text"
                placeholder="Search..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                aria-label="Search options"
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: 'var(--color-foreground)',
                  fontSize: 'var(--text-footnote)',
                  padding: 0,
                }}
              />
            </div>

            {/* Options */}
            <div
              style={{
                maxHeight: '220px',
                overflowY: 'auto',
                padding: 'var(--space-1)',
              }}
            >
              {filteredOptions.length === 0 ? (
                <div
                  style={{
                    padding: 'var(--space-4)',
                    textAlign: 'center',
                    fontSize: 'var(--text-footnote)',
                    color: 'var(--color-foreground-tertiary)',
                  }}
                >
                  No options found
                </div>
              ) : (
                filteredOptions.map((opt) => {
                  const isSelected = selectedValues.includes(opt.value)
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      disabled={opt.disabled}
                      onClick={() => handleSelect(opt.value)}
                      style={{
                        width: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-3)',
                        padding: 'var(--space-2) var(--space-3)',
                        borderRadius: 'var(--radius-md)',
                        border: 'none',
                        cursor: opt.disabled ? 'not-allowed' : 'pointer',
                        backgroundColor: isSelected
                          ? 'color-mix(in srgb, var(--color-primary) 12%, transparent)'
                          : 'transparent',
                        color: isSelected ? 'var(--color-primary)' : 'var(--color-foreground)',
                        fontSize: 'var(--text-subheadline)',
                        fontWeight: isSelected ? 600 : 400,
                        opacity: opt.disabled ? 0.4 : 1,
                        textAlign: 'left',
                        transition: `background-color var(--duration-fast) var(--ease-apple)`,
                      }}
                      onMouseEnter={(e) => {
                        if (!opt.disabled) {
                          ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = isSelected
                            ? 'color-mix(in srgb, var(--color-primary) 18%, transparent)'
                            : 'var(--color-surface-overlay)'
                        }
                      }}
                      onMouseLeave={(e) => {
                        ;(e.currentTarget as HTMLButtonElement).style.backgroundColor = isSelected
                          ? 'color-mix(in srgb, var(--color-primary) 12%, transparent)'
                          : 'transparent'
                      }}
                    >
                      {/* Checkbox for multiple */}
                      {multiple && (
                        <span
                          aria-hidden="true"
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: '16px',
                            height: '16px',
                            borderRadius: 'var(--radius-sm)',
                            border: `1.5px solid ${isSelected ? 'var(--color-primary)' : 'var(--color-border)'}`,
                            backgroundColor: isSelected ? 'var(--color-primary)' : 'transparent',
                            color: 'hsl(0, 0%, 100%)',
                            flexShrink: 0,
                            transition: `background-color var(--duration-fast) var(--ease-apple),
                                         border-color var(--duration-fast) var(--ease-apple)`,
                          }}
                        >
                          {isSelected && <CheckIcon />}
                        </span>
                      )}

                      <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {opt.label}
                      </span>

                      {/* Checkmark for single */}
                      {!multiple && isSelected && (
                        <span aria-hidden="true" style={{ color: 'var(--color-primary)', flexShrink: 0 }}>
                          <CheckIcon />
                        </span>
                      )}
                    </button>
                  )
                })
              )}
            </div>
          </div>
        )}
      </div>

      {error && (
        <p
          id={errorId}
          role="alert"
          style={{
            fontSize: 'var(--text-footnote)',
            color: 'var(--color-destructive)',
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-1)',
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
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          {error}
        </p>
      )}
    </div>
  )
}
