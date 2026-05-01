import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from '@/components/ui/Card'

describe('Card', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders children', () => {
    render(<Card><p>Content</p></Card>)
    expect(screen.getByText('Content')).toBeInTheDocument()
  })

  it('uses CSS variable for background color', () => {
    render(<Card data-testid="card">Content</Card>)
    const card = screen.getByTestId('card')
    expect(card.style.backgroundColor).toBe('var(--color-surface)')
  })

  it('uses CSS variable for border-radius', () => {
    render(<Card data-testid="card">Content</Card>)
    const card = screen.getByTestId('card')
    expect(card.style.borderRadius).toBe('var(--radius-2xl)')
  })

  it('uses CSS variable for border', () => {
    render(<Card data-testid="card">Content</Card>)
    const card = screen.getByTestId('card')
    expect(card.style.border).toBe('1px solid var(--color-border)')
  })

  // ── Clickable card ─────────────────────────────────────────────────────────

  it('non-clickable card has no role="button"', () => {
    render(<Card data-testid="card">Content</Card>)
    const card = screen.getByTestId('card')
    expect(card).not.toHaveAttribute('role', 'button')
  })

  it('clickable card has role="button" and tabIndex=0', () => {
    render(<Card clickable data-testid="card">Content</Card>)
    const card = screen.getByTestId('card')
    expect(card).toHaveAttribute('role', 'button')
    expect(card).toHaveAttribute('tabindex', '0')
  })

  it('clickable card fires onClick', async () => {
    const onClick = vi.fn()
    render(<Card clickable onClick={onClick}>Content</Card>)
    await userEvent.click(screen.getByRole('button'))
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('clickable card fires onClick on Enter key', async () => {
    const onClick = vi.fn()
    render(<Card clickable onClick={onClick}>Content</Card>)
    screen.getByRole('button').focus()
    await userEvent.keyboard('{Enter}')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  it('clickable card fires onClick on Space key', async () => {
    const onClick = vi.fn()
    render(<Card clickable onClick={onClick}>Content</Card>)
    screen.getByRole('button').focus()
    await userEvent.keyboard(' ')
    expect(onClick).toHaveBeenCalledTimes(1)
  })

  // ── Sub-components ─────────────────────────────────────────────────────────

  it('CardHeader renders children', () => {
    render(<CardHeader><span>Header</span></CardHeader>)
    expect(screen.getByText('Header')).toBeInTheDocument()
  })

  it('CardTitle renders as h3 by default', () => {
    render(<CardTitle>My Title</CardTitle>)
    expect(screen.getByRole('heading', { level: 3, name: 'My Title' })).toBeInTheDocument()
  })

  it('CardTitle renders as specified heading level via as prop', () => {
    render(<CardTitle as="h2">My Title</CardTitle>)
    expect(screen.getByRole('heading', { level: 2, name: 'My Title' })).toBeInTheDocument()
  })

  it('CardTitle uses CSS variable for color', () => {
    render(<CardTitle data-testid="title">Title</CardTitle>)
    const title = screen.getByTestId('title')
    expect(title.style.color).toBe('var(--color-foreground)')
  })

  it('CardDescription renders as paragraph', () => {
    render(<CardDescription>A description</CardDescription>)
    expect(screen.getByText('A description').tagName).toBe('P')
  })

  it('CardDescription uses secondary foreground color variable', () => {
    render(<CardDescription data-testid="desc">Desc</CardDescription>)
    const desc = screen.getByTestId('desc')
    expect(desc.style.color).toBe('var(--color-foreground-secondary)')
  })

  it('CardContent renders children with padding', () => {
    render(<CardContent data-testid="content">Body</CardContent>)
    const content = screen.getByTestId('content')
    expect(content).toBeInTheDocument()
    expect(content.style.padding).toBe('var(--space-6)')
  })

  it('CardFooter renders children', () => {
    render(<CardFooter><button>Action</button></CardFooter>)
    expect(screen.getByRole('button', { name: 'Action' })).toBeInTheDocument()
  })

  it('CardFooter uses CSS variable for border-top', () => {
    render(<CardFooter data-testid="footer">Footer</CardFooter>)
    const footer = screen.getByTestId('footer')
    expect(footer.style.borderTop).toBe('1px solid var(--color-border-subtle)')
  })

  // ── Elevated prop ──────────────────────────────────────────────────────────

  it('elevated prop applies shadow via CSS variable', () => {
    render(<Card elevated={2} data-testid="card">Content</Card>)
    const card = screen.getByTestId('card')
    expect(card.style.boxShadow).toContain('var(--shadow-elevation-2)')
  })
})
