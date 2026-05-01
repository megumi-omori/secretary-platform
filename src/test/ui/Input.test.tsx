import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Input } from '@/components/ui/Input'

describe('Input', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders an input element', () => {
    render(<Input />)
    expect(screen.getByRole('textbox')).toBeInTheDocument()
  })

  it('renders with a label when label prop is provided', () => {
    render(<Input label="Email" />)
    expect(screen.getByLabelText('Email')).toBeInTheDocument()
  })

  it('label htmlFor links to input id', () => {
    render(<Input label="Name" id="name-input" />)
    const input = screen.getByLabelText('Name')
    expect(input).toHaveAttribute('id', 'name-input')
  })

  it('renders placeholder text', () => {
    render(<Input placeholder="Enter text..." />)
    expect(screen.getByPlaceholderText('Enter text...')).toBeInTheDocument()
  })

  // ── Design tokens ──────────────────────────────────────────────────────────

  it('uses CSS variable for background color', () => {
    render(<Input data-testid="input" />)
    const input = screen.getByRole('textbox')
    expect(input.style.backgroundColor).toBe('var(--color-surface)')
  })

  it('uses CSS variable for text color', () => {
    render(<Input />)
    const input = screen.getByRole('textbox')
    expect(input.style.color).toBe('var(--color-foreground)')
  })

  it('uses CSS variable for border-radius', () => {
    render(<Input />)
    const input = screen.getByRole('textbox')
    expect(input.style.borderRadius).toBe('var(--radius-lg)')
  })

  // ── Error state ────────────────────────────────────────────────────────────

  it('renders error message when error prop is given', () => {
    render(<Input error="This field is required" />)
    expect(screen.getByRole('alert')).toHaveTextContent('This field is required')
  })

  it('sets aria-invalid on input when there is an error', () => {
    render(<Input error="Bad value" />)
    expect(screen.getByRole('textbox')).toHaveAttribute('aria-invalid', 'true')
  })

  it('links error message to input via aria-describedby', () => {
    render(<Input error="Required" />)
    const input = screen.getByRole('textbox')
    const errorEl = screen.getByRole('alert')
    expect(input.getAttribute('aria-describedby')).toContain(errorEl.id)
  })

  it('uses destructive CSS variable for error border color', () => {
    render(<Input error="Error" />)
    const input = screen.getByRole('textbox')
    expect(input.style.border).toContain('var(--color-destructive)')
  })

  // ── Hint text ──────────────────────────────────────────────────────────────

  it('renders hint when provided and no error', () => {
    render(<Input hint="Must be at least 8 characters" />)
    expect(screen.getByText('Must be at least 8 characters')).toBeInTheDocument()
  })

  it('hides hint when error is present', () => {
    render(<Input hint="Hint text" error="Error" />)
    expect(screen.queryByText('Hint text')).not.toBeInTheDocument()
  })

  // ── Password type ──────────────────────────────────────────────────────────

  it('password type renders toggle button', () => {
    render(<Input type="password" />)
    expect(screen.getByRole('button', { name: /show password/i })).toBeInTheDocument()
  })

  it('password toggle button reveals text on click', async () => {
    render(<Input type="password" />)
    const input = screen.getByDisplayValue('') as HTMLInputElement
    expect(input.type).toBe('password')
    await userEvent.click(screen.getByRole('button', { name: /show password/i }))
    expect(input.type).toBe('text')
  })

  it('password toggle button label changes after toggling', async () => {
    render(<Input type="password" />)
    await userEvent.click(screen.getByRole('button', { name: /show password/i }))
    expect(screen.getByRole('button', { name: /hide password/i })).toBeInTheDocument()
  })

  // ── Search type ────────────────────────────────────────────────────────────

  it('search type renders with searchbox role', () => {
    render(<Input type="search" />)
    expect(screen.getByRole('searchbox')).toBeInTheDocument()
  })

  // ── Disabled state ─────────────────────────────────────────────────────────

  it('disabled input is not interactive', () => {
    render(<Input disabled />)
    expect(screen.getByRole('textbox')).toBeDisabled()
  })

  // ── Keyboard accessibility ─────────────────────────────────────────────────

  it('typing updates the input value', async () => {
    render(<Input />)
    const input = screen.getByRole('textbox')
    await userEvent.type(input, 'hello')
    expect(input).toHaveValue('hello')
  })
})
