import React from 'react'
import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Button } from '@/components/ui/Button'

describe('Button', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders children', () => {
    render(<Button>Click me</Button>)
    expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument()
  })

  it('renders all five variants without crashing', () => {
    const variants = ['primary', 'secondary', 'outline', 'ghost', 'destructive'] as const
    for (const variant of variants) {
      const { unmount } = render(<Button variant={variant}>{variant}</Button>)
      expect(screen.getByRole('button', { name: variant })).toBeInTheDocument()
      unmount()
    }
  })

  it('renders all three sizes without crashing', () => {
    const sizes = ['sm', 'md', 'lg'] as const
    for (const size of sizes) {
      const { unmount } = render(<Button size={size}>btn</Button>)
      expect(screen.getByRole('button')).toBeInTheDocument()
      unmount()
    }
  })

  it('renders leftIcon and rightIcon when provided', () => {
    render(
      <Button leftIcon={<span data-testid="left-icon" />} rightIcon={<span data-testid="right-icon" />}>
        Text
      </Button>
    )
    expect(screen.getByTestId('left-icon')).toBeInTheDocument()
    expect(screen.getByTestId('right-icon')).toBeInTheDocument()
  })

  // ── Design tokens ──────────────────────────────────────────────────────────

  it('primary variant uses CSS variable for background color, not raw hex', () => {
    render(<Button variant="primary">Primary</Button>)
    const btn = screen.getByRole('button')
    const bg = btn.style.backgroundColor
    // Must be a CSS variable reference, not a raw hex/rgb literal
    expect(bg).toBe('var(--color-primary)')
  })

  it('secondary variant uses CSS variable for background color', () => {
    render(<Button variant="secondary">Secondary</Button>)
    const btn = screen.getByRole('button')
    expect(btn.style.backgroundColor).toBe('var(--color-surface-elevated)')
  })

  it('destructive variant uses CSS variable for background color', () => {
    render(<Button variant="destructive">Delete</Button>)
    const btn = screen.getByRole('button')
    expect(btn.style.backgroundColor).toBe('var(--color-destructive)')
  })

  it('uses CSS variable for border-radius (pill shape)', () => {
    render(<Button>Test</Button>)
    const btn = screen.getByRole('button')
    expect(btn.style.borderRadius).toBe('var(--radius-full)')
  })

  // ── Loading state ──────────────────────────────────────────────────────────

  it('shows Spinner when loading=true', () => {
    render(<Button loading>Loading</Button>)
    // Spinner has role="status"
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('is disabled and aria-busy when loading=true', () => {
    render(<Button loading>Loading</Button>)
    const btn = screen.getByRole('button')
    expect(btn).toBeDisabled()
    expect(btn).toHaveAttribute('aria-busy', 'true')
  })

  it('does not render icons when loading', () => {
    render(
      <Button loading leftIcon={<span data-testid="left-icon" />}>
        Loading
      </Button>
    )
    expect(screen.queryByTestId('left-icon')).not.toBeInTheDocument()
  })

  // ── Disabled state ─────────────────────────────────────────────────────────

  it('is disabled when disabled=true', () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole('button')).toBeDisabled()
  })

  it('sets aria-disabled when disabled', () => {
    render(<Button disabled>Disabled</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-disabled', 'true')
  })

  it('does not fire onClick when disabled', async () => {
    const onClick = vi.fn()
    render(<Button disabled onClick={onClick}>Disabled</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).not.toHaveBeenCalled()
  })

  // ── Interactivity ──────────────────────────────────────────────────────────

  it('calls onClick handler when clicked', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Click</Button>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('forwards ref to the underlying button element', () => {
    const ref = React.createRef<HTMLButtonElement>()
    render(<Button ref={ref}>Ref test</Button>)
    expect(ref.current).toBeInstanceOf(HTMLButtonElement)
  })

  // ── Keyboard accessibility ─────────────────────────────────────────────────

  it('can be activated with Enter key', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Enter</Button>)
    const btn = screen.getByRole('button')
    btn.focus()
    await userEvent.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('can be activated with Space key', async () => {
    const onClick = vi.fn()
    render(<Button onClick={onClick}>Space</Button>)
    const btn = screen.getByRole('button')
    btn.focus()
    await userEvent.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
