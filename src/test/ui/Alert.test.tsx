import { describe, it, expect, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Alert } from '@/components/ui/Alert'

describe('Alert', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders message text', () => {
    render(<Alert message="Something went wrong" />)
    expect(screen.getByText('Something went wrong')).toBeInTheDocument()
  })

  it('renders title when provided', () => {
    render(<Alert title="Error" message="Details here" />)
    expect(screen.getByText('Error')).toBeInTheDocument()
  })

  it('has role="alert" for screen readers', () => {
    render(<Alert message="Alert!" />)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })

  it('has aria-live="polite"', () => {
    render(<Alert message="Polite alert" />)
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'polite')
  })

  // ── Variants ──────────────────────────────────────────────────────────────

  it.each(['info', 'success', 'warning', 'error'] as const)(
    'renders %s variant without crashing',
    (variant) => {
      render(<Alert variant={variant} message="Test" />)
      expect(screen.getByRole('alert')).toBeInTheDocument()
    }
  )

  it('info variant uses primary color CSS variable for accent', () => {
    render(<Alert variant="info" message="Info" />)
    const alert = screen.getByRole('alert')
    // borderLeft should use var(--color-primary)
    expect(alert.style.borderLeft).toContain('var(--color-primary)')
  })

  it('success variant uses success color CSS variable for accent', () => {
    render(<Alert variant="success" message="Success" />)
    const alert = screen.getByRole('alert')
    expect(alert.style.borderLeft).toContain('var(--color-success)')
  })

  it('warning variant uses warning color CSS variable for accent', () => {
    render(<Alert variant="warning" message="Warning" />)
    const alert = screen.getByRole('alert')
    expect(alert.style.borderLeft).toContain('var(--color-warning)')
  })

  it('error variant uses destructive color CSS variable for accent', () => {
    render(<Alert variant="error" message="Error" />)
    const alert = screen.getByRole('alert')
    expect(alert.style.borderLeft).toContain('var(--color-destructive)')
  })

  it('uses CSS variable for border-radius', () => {
    render(<Alert message="Test" />)
    expect(screen.getByRole('alert').style.borderRadius).toBe('var(--radius-lg)')
  })

  // ── Dismissible ────────────────────────────────────────────────────────────

  it('does not render dismiss button when dismissible=false', () => {
    render(<Alert message="Not dismissible" />)
    expect(screen.queryByRole('button', { name: /dismiss alert/i })).not.toBeInTheDocument()
  })

  it('renders dismiss button when dismissible=true', () => {
    render(<Alert message="Dismissible" dismissible />)
    expect(screen.getByRole('button', { name: /dismiss alert/i })).toBeInTheDocument()
  })

  it('dismiss button has accessible label', () => {
    render(<Alert message="Dismiss me" dismissible />)
    const btn = screen.getByRole('button', { name: /dismiss alert/i })
    expect(btn).toHaveAttribute('aria-label', 'Dismiss alert')
  })

  it('alert disappears after dismiss (after animation timeout)', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: false })
    render(<Alert message="Dismiss me" dismissible />)
    // Use fireEvent (synchronous) so fake timers don't block userEvent internals
    act(() => {
      screen.getByRole('button', { name: /dismiss alert/i }).click()
    })
    act(() => { vi.advanceTimersByTime(300) })
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    vi.useRealTimers()
  })

  it('calls onDismiss callback after dismiss', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: false })
    const onDismiss = vi.fn()
    render(<Alert message="Dismiss" dismissible onDismiss={onDismiss} />)
    act(() => {
      screen.getByRole('button', { name: /dismiss alert/i }).click()
    })
    act(() => { vi.advanceTimersByTime(300) })
    expect(onDismiss).toHaveBeenCalledTimes(1)
    vi.useRealTimers()
  })
})
