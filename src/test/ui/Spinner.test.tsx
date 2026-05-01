import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Spinner } from '@/components/ui/Spinner'

describe('Spinner', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders an SVG element', () => {
    render(<Spinner />)
    // role="status" is on the SVG
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('has default aria-label "Loading"', () => {
    render(<Spinner />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Loading')
  })

  it('accepts a custom aria-label', () => {
    render(<Spinner aria-label="Saving..." />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-label', 'Saving...')
  })

  it('has aria-live="polite" for screen reader announcements', () => {
    render(<Spinner />)
    expect(screen.getByRole('status')).toHaveAttribute('aria-live', 'polite')
  })

  // ── Sizes ─────────────────────────────────────────────────────────────────

  it.each(['xs', 'sm', 'md', 'lg', 'xl'] as const)('renders size=%s without crashing', (size) => {
    render(<Spinner size={size} />)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('xs size uses 12px dimension', () => {
    render(<Spinner size="xs" />)
    const svg = screen.getByRole('status')
    expect(svg).toHaveAttribute('width', '12px')
    expect(svg).toHaveAttribute('height', '12px')
  })

  it('md size uses 24px dimension (default)', () => {
    render(<Spinner />)
    const svg = screen.getByRole('status')
    expect(svg).toHaveAttribute('width', '24px')
    expect(svg).toHaveAttribute('height', '24px')
  })

  it('xl size uses 48px dimension', () => {
    render(<Spinner size="xl" />)
    const svg = screen.getByRole('status')
    expect(svg).toHaveAttribute('width', '48px')
    expect(svg).toHaveAttribute('height', '48px')
  })

  // ── Variants ──────────────────────────────────────────────────────────────

  it.each(['primary', 'white', 'muted'] as const)('renders variant=%s without crashing', (variant) => {
    render(<Spinner variant={variant} />)
    expect(screen.getByRole('status')).toBeInTheDocument()
  })

  it('primary variant uses CSS variable for color', () => {
    render(<Spinner variant="primary" />)
    const svg = screen.getByRole('status')
    // The circle arc path stroke should use var(--color-primary)
    const paths = svg.querySelectorAll('circle, path')
    const hasVarColor = Array.from(paths).some(
      (el) => el.getAttribute('stroke') === 'var(--color-primary)'
    )
    expect(hasVarColor).toBe(true)
  })

  it('muted variant uses CSS variable for color', () => {
    render(<Spinner variant="muted" />)
    const svg = screen.getByRole('status')
    const paths = svg.querySelectorAll('circle, path')
    const hasVarColor = Array.from(paths).some(
      (el) => el.getAttribute('stroke') === 'var(--color-muted-foreground)'
    )
    expect(hasVarColor).toBe(true)
  })

  // ── Animation ─────────────────────────────────────────────────────────────

  it('has spin animation applied', () => {
    render(<Spinner />)
    const svg = screen.getByRole('status')
    expect(svg.style.animation).toContain('spin')
  })
})
