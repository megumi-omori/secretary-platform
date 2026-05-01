import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { usePathname } from 'next/navigation'
import { Sidebar } from '@/components/layout/Sidebar'

const mockUsePathname = usePathname as ReturnType<typeof vi.fn>

describe('Sidebar', () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue('/dashboard')
  })

  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders the nav element with label', () => {
    render(<Sidebar />)
    expect(screen.getByRole('navigation', { name: 'メインナビゲーション' })).toBeInTheDocument()
  })

  it('renders the AI Secretary logo link', () => {
    render(<Sidebar />)
    expect(screen.getByRole('link', { name: /AI Secretary ホームへ/i })).toBeInTheDocument()
  })

  it('logo link points to /dashboard', () => {
    render(<Sidebar />)
    const logoLink = screen.getByRole('link', { name: /AI Secretary ホームへ/i })
    expect(logoLink).toHaveAttribute('href', '/dashboard')
  })

  it('renders all 6 navigation links', () => {
    render(<Sidebar />)
    expect(screen.getByRole('link', { name: /ダッシュボード/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /タスク管理/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /カレンダー/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /文章校正/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /議事録/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /リサーチ/ })).toBeInTheDocument()
  })

  // ── Navigation hrefs ───────────────────────────────────────────────────────

  it('ダッシュボード link points to /dashboard', () => {
    render(<Sidebar />)
    const links = screen.getAllByRole('link')
    const dashboardLink = links.find((l) => l.textContent?.includes('ダッシュボード') && l.getAttribute('href') === '/dashboard')
    expect(dashboardLink).toBeDefined()
  })

  it('タスク管理 link points to /dashboard/tasks', () => {
    render(<Sidebar />)
    const link = screen.getByRole('link', { name: /タスク管理/ })
    expect(link).toHaveAttribute('href', '/dashboard/tasks')
  })

  it('カレンダー link points to /dashboard/calendar', () => {
    render(<Sidebar />)
    const link = screen.getByRole('link', { name: /カレンダー/ })
    expect(link).toHaveAttribute('href', '/dashboard/calendar')
  })

  it('文章校正 link points to /dashboard/documents/proofread', () => {
    render(<Sidebar />)
    const link = screen.getByRole('link', { name: /文章校正/ })
    expect(link).toHaveAttribute('href', '/dashboard/documents/proofread')
  })

  it('議事録 link points to /dashboard/documents/minutes', () => {
    render(<Sidebar />)
    const link = screen.getByRole('link', { name: /議事録/ })
    expect(link).toHaveAttribute('href', '/dashboard/documents/minutes')
  })

  it('リサーチ link points to /dashboard/documents/research', () => {
    render(<Sidebar />)
    const link = screen.getByRole('link', { name: /リサーチ/ })
    expect(link).toHaveAttribute('href', '/dashboard/documents/research')
  })

  // ── Active state ───────────────────────────────────────────────────────────

  it('active route link has aria-current="page"', () => {
    mockUsePathname.mockReturnValue('/dashboard/tasks')
    render(<Sidebar />)
    const tasksLinks = screen.getAllByRole('link', { name: /タスク管理/ })
    const navLink = tasksLinks.find((l) => l.getAttribute('href') === '/dashboard/tasks')
    expect(navLink).toHaveAttribute('aria-current', 'page')
  })

  // ── Design tokens ──────────────────────────────────────────────────────────

  it('nav uses CSS variable for background color', () => {
    render(<Sidebar />)
    const nav = screen.getByRole('navigation', { name: 'メインナビゲーション' })
    expect(nav.style.backgroundColor).toBe('var(--color-surface)')
  })

  it('nav uses CSS variable for border-right', () => {
    render(<Sidebar />)
    const nav = screen.getByRole('navigation', { name: 'メインナビゲーション' })
    expect(nav.style.borderRight).toBe('1px solid var(--color-border)')
  })

  // ── User footer ────────────────────────────────────────────────────────────

  it('renders user name in footer', () => {
    render(<Sidebar userName="John Doe" />)
    expect(screen.getByText('John Doe')).toBeInTheDocument()
  })

  it('renders user email in footer when provided', () => {
    render(<Sidebar userName="John Doe" userEmail="john@example.com" />)
    expect(screen.getByText('john@example.com')).toBeInTheDocument()
  })

  it('renders user initials in avatar', () => {
    render(<Sidebar userName="John Doe" />)
    expect(screen.getByText('JD')).toBeInTheDocument()
  })

  it('avatar uses CSS variable for background color', () => {
    render(<Sidebar userName="John" data-testid="sidebar" />)
    // The avatar div — find by initials text and check its parent style
    const initialsEl = screen.getByText('J')
    expect(initialsEl.style.backgroundColor).toBe('var(--color-primary)')
  })
})
