import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { usePathname } from 'next/navigation'
import { NavigationItem } from '@/components/layout/NavigationItem'

const mockUsePathname = usePathname as ReturnType<typeof vi.fn>

// Icon stub
const TestIcon = () => <svg data-testid="icon" aria-hidden="true" />

describe('NavigationItem', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders the label', () => {
    mockUsePathname.mockReturnValue('/dashboard')
    render(<NavigationItem href="/dashboard" icon={<TestIcon />} label="Dashboard" />)
    expect(screen.getByText('Dashboard')).toBeInTheDocument()
  })

  it('renders as an anchor with correct href', () => {
    mockUsePathname.mockReturnValue('/dashboard')
    render(<NavigationItem href="/dashboard/tasks" icon={<TestIcon />} label="Tasks" />)
    const link = screen.getByRole('link', { name: /tasks/i })
    expect(link).toHaveAttribute('href', '/dashboard/tasks')
  })

  it('renders the icon', () => {
    mockUsePathname.mockReturnValue('/dashboard')
    render(<NavigationItem href="/dashboard" icon={<TestIcon />} label="Home" />)
    expect(screen.getByTestId('icon')).toBeInTheDocument()
  })

  // ── Active state ───────────────────────────────────────────────────────────

  it('sets aria-current="page" when route is active', () => {
    mockUsePathname.mockReturnValue('/dashboard')
    render(<NavigationItem href="/dashboard" icon={<TestIcon />} label="Dashboard" />)
    expect(screen.getByRole('link', { name: /dashboard/i })).toHaveAttribute('aria-current', 'page')
  })

  it('does not set aria-current when route is not active', () => {
    mockUsePathname.mockReturnValue('/dashboard/tasks')
    render(<NavigationItem href="/dashboard" icon={<TestIcon />} label="Dashboard" />)
    expect(screen.getByRole('link', { name: /dashboard/i })).not.toHaveAttribute('aria-current')
  })

  it('is active when pathname starts with href (sub-routes)', () => {
    mockUsePathname.mockReturnValue('/dashboard/tasks/123')
    render(<NavigationItem href="/dashboard/tasks" icon={<TestIcon />} label="Tasks" />)
    expect(screen.getByRole('link', { name: /tasks/i })).toHaveAttribute('aria-current', 'page')
  })

  it('dashboard link is only active on exact /dashboard path', () => {
    mockUsePathname.mockReturnValue('/dashboard/tasks')
    render(<NavigationItem href="/dashboard" icon={<TestIcon />} label="Dashboard" />)
    // Should NOT be active for /dashboard/tasks when href is /dashboard
    expect(screen.getByRole('link', { name: /dashboard/i })).not.toHaveAttribute('aria-current', 'page')
  })

  // ── Design tokens ──────────────────────────────────────────────────────────

  it('active link uses CSS variable for background color', () => {
    mockUsePathname.mockReturnValue('/dashboard')
    render(<NavigationItem href="/dashboard" icon={<TestIcon />} label="Dashboard" />)
    const link = screen.getByRole('link', { name: /dashboard/i })
    expect(link.style.backgroundColor).toBe('var(--color-surface-elevated)')
  })

  it('inactive link has transparent background', () => {
    mockUsePathname.mockReturnValue('/dashboard/tasks')
    render(<NavigationItem href="/dashboard" icon={<TestIcon />} label="Dashboard" />)
    const link = screen.getByRole('link', { name: /dashboard/i })
    expect(link.style.backgroundColor).toBe('transparent')
  })

  it('active link has primary color left border', () => {
    mockUsePathname.mockReturnValue('/dashboard')
    render(<NavigationItem href="/dashboard" icon={<TestIcon />} label="Dashboard" />)
    const link = screen.getByRole('link', { name: /dashboard/i })
    expect(link.style.borderLeft).toBe('2px solid var(--color-primary)')
  })

  it('inactive link has transparent left border', () => {
    mockUsePathname.mockReturnValue('/dashboard/tasks')
    render(<NavigationItem href="/dashboard" icon={<TestIcon />} label="Dashboard" />)
    const link = screen.getByRole('link', { name: /dashboard/i })
    expect(link.style.borderLeft).toBe('2px solid transparent')
  })

  it('uses CSS variable for border-radius', () => {
    mockUsePathname.mockReturnValue('/dashboard')
    render(<NavigationItem href="/dashboard" icon={<TestIcon />} label="Dashboard" />)
    const link = screen.getByRole('link', { name: /dashboard/i })
    expect(link.style.borderRadius).toBe('var(--radius-md)')
  })

  // ── Badge ─────────────────────────────────────────────────────────────────

  it('does not render badge when badge=0', () => {
    mockUsePathname.mockReturnValue('/dashboard')
    render(<NavigationItem href="/dashboard" icon={<TestIcon />} label="Dashboard" badge={0} />)
    expect(screen.queryByLabelText(/件/)).not.toBeInTheDocument()
  })

  it('renders badge count when badge > 0', () => {
    mockUsePathname.mockReturnValue('/dashboard')
    render(<NavigationItem href="/dashboard/tasks" icon={<TestIcon />} label="Tasks" badge={3} />)
    expect(screen.getByText('3')).toBeInTheDocument()
  })

  it('caps badge display at 99+', () => {
    mockUsePathname.mockReturnValue('/dashboard')
    render(<NavigationItem href="/dashboard/tasks" icon={<TestIcon />} label="Tasks" badge={150} />)
    expect(screen.getByText('99+')).toBeInTheDocument()
  })
})
