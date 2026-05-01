import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Badge } from '@/components/ui/Badge'

describe('Badge', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders children', () => {
    render(<Badge>Active</Badge>)
    expect(screen.getByText('Active')).toBeInTheDocument()
  })

  it('renders as a span element', () => {
    render(<Badge data-testid="badge">Tag</Badge>)
    expect(screen.getByTestId('badge').tagName).toBe('SPAN')
  })

  // ── Variants ──────────────────────────────────────────────────────────────

  it.each(['default', 'primary', 'success', 'warning', 'error', 'outline'] as const)(
    'renders %s variant without crashing',
    (variant) => {
      render(<Badge variant={variant}>{variant}</Badge>)
      expect(screen.getByText(variant)).toBeInTheDocument()
    }
  )

  it('default variant uses CSS variable for background', () => {
    render(<Badge data-testid="b">Default</Badge>)
    const badge = screen.getByTestId('b')
    expect(badge.style.backgroundColor).toBe('var(--color-surface-elevated)')
  })

  it('default variant uses CSS variable for color', () => {
    render(<Badge data-testid="b">Default</Badge>)
    const badge = screen.getByTestId('b')
    expect(badge.style.color).toBe('var(--color-foreground-secondary)')
  })

  it('uses CSS variable for border-radius (pill shape)', () => {
    render(<Badge data-testid="b">Test</Badge>)
    const badge = screen.getByTestId('b')
    expect(badge.style.borderRadius).toBe('var(--radius-full)')
  })

  // ── Sizes ─────────────────────────────────────────────────────────────────

  it.each(['sm', 'md', 'lg'] as const)('renders size=%s without crashing', (size) => {
    render(<Badge size={size}>Size</Badge>)
    expect(screen.getByText('Size')).toBeInTheDocument()
  })

  it('sm size uses caption-2 font size CSS variable', () => {
    render(<Badge size="sm" data-testid="b">sm</Badge>)
    const badge = screen.getByTestId('b')
    expect(badge.style.fontSize).toBe('var(--text-caption-2)')
  })

  it('lg size uses footnote font size CSS variable', () => {
    render(<Badge size="lg" data-testid="b">lg</Badge>)
    const badge = screen.getByTestId('b')
    expect(badge.style.fontSize).toBe('var(--text-footnote)')
  })

  // ── Removable ─────────────────────────────────────────────────────────────

  it('does not render remove button when removable=false', () => {
    render(<Badge>Label</Badge>)
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })

  it('renders remove button when removable=true', () => {
    render(<Badge removable>Label</Badge>)
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('remove button has accessible label for string children', () => {
    render(<Badge removable>Tag</Badge>)
    expect(screen.getByRole('button')).toHaveAttribute('aria-label', 'Remove Tag')
  })

  it('calls onRemove when remove button is clicked', async () => {
    const onRemove = vi.fn()
    render(<Badge removable onRemove={onRemove}>Label</Badge>)
    await userEvent.click(screen.getByRole('button'))
    expect(onRemove).toHaveBeenCalledTimes(1)
  })

  it('remove button click does not bubble to parent', async () => {
    const parentClick = vi.fn()
    render(
      <div onClick={parentClick}>
        <Badge removable onRemove={vi.fn()}>Label</Badge>
      </div>
    )
    await userEvent.click(screen.getByRole('button'))
    expect(parentClick).not.toHaveBeenCalled()
  })
})
