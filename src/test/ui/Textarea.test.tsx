import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Textarea } from '@/components/ui/Textarea'

describe('Textarea', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders a textarea element', () => {
    render(<Textarea />)
    expect(screen.getByRole('textbox')).toBeInTheDocument()
    expect(screen.getByRole('textbox').tagName).toBe('TEXTAREA')
  })

  it('renders label when provided', () => {
    render(<Textarea label="Comments" />)
    expect(screen.getByLabelText('Comments')).toBeInTheDocument()
  })

  it('renders placeholder text', () => {
    render(<Textarea placeholder="Enter your text..." />)
    expect(screen.getByPlaceholderText('Enter your text...')).toBeInTheDocument()
  })

  // ── Design tokens ──────────────────────────────────────────────────────────

  it('uses CSS variable for background color', () => {
    render(<Textarea />)
    const ta = screen.getByRole('textbox')
    expect(ta.style.backgroundColor).toBe('var(--color-surface)')
  })

  it('uses CSS variable for text color', () => {
    render(<Textarea />)
    const ta = screen.getByRole('textbox')
    expect(ta.style.color).toBe('var(--color-foreground)')
  })

  it('uses CSS variable for border-radius', () => {
    render(<Textarea />)
    const ta = screen.getByRole('textbox')
    expect(ta.style.borderRadius).toBe('var(--radius-lg)')
  })

  // ── Error state ────────────────────────────────────────────────────────────

  it('renders error message when error prop is provided', () => {
    render(<Textarea error="Too short" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Too short')
  })

  it('sets aria-invalid on textarea when error is present', () => {
    render(<Textarea error="Required" />)
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
  })

  it('uses destructive CSS variable for error border color', () => {
    render(<Textarea error="Error" />)
    const ta = screen.getByRole('textbox')
    expect(ta.style.border).toContain('var(--color-destructive)')
  })

  // ── Hint ──────────────────────────────────────────────────────────────────

  it('renders hint text when provided', () => {
    render(<Textarea hint="Max 500 characters" />)
    expect(screen.getByText('Max 500 characters')).toBeInTheDocument()
  })

  it('hides hint when error is present', () => {
    render(<Textarea hint="Hint" error="Required" />)
    expect(screen.queryByText('Hint')).not.toBeInTheDocument()
  })

  // ── Character counter ──────────────────────────────────────────────────────

  it('renders character counter when maxLength is provided', () => {
    render(<Textarea maxLength={100} />)
    expect(screen.getByText('0/100')).toBeInTheDocument()
  })

  it('updates character counter as user types', async () => {
    render(<Textarea maxLength={100} />)
    await userEvent.type(screen.getByRole('textbox'), 'hello')
    expect(screen.getByText('5/100')).toBeInTheDocument()
  })

  it('counter uses aria-live polite', () => {
    render(<Textarea maxLength={50} />)
    // Find the counter element
    const counter = screen.getByText('0/50')
    expect(counter).toHaveAttribute('aria-live', 'polite')
  })

  // ── Disabled ──────────────────────────────────────────────────────────────

  it('is disabled when disabled prop is set', () => {
    render(<Textarea disabled />)
    expect(screen.getByRole('textbox')).toBeDisabled()
  })

  // ── Typing ────────────────────────────────────────────────────────────────

  it('calls onChange when user types', async () => {
    const onChange = vi.fn()
    render(<Textarea onChange={onChange} />)
    await userEvent.type(screen.getByRole('textbox'), 'a')
    expect(onChange).toHaveBeenCalled()
  })

  it('respects rows prop', () => {
    render(<Textarea rows={6} />)
    const ta = screen.getByRole('textbox') as HTMLTextAreaElement
    expect(ta.rows).toBe(6)
  })
})
