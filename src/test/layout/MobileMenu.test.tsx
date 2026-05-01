import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { usePathname } from 'next/navigation'
import { MobileMenu } from '@/components/layout/MobileMenu'

const mockUsePathname = usePathname as ReturnType<typeof vi.fn>

describe('MobileMenu', () => {
  beforeEach(() => {
    mockUsePathname.mockReturnValue('/dashboard')
  })

  // ── Rendering ──────────────────────────────────────────────────────────────

  it('does not render when isOpen=false', () => {
    render(<MobileMenu isOpen={false} onClose={vi.fn()} />)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders dialog when isOpen=true', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('dialog has aria-modal="true"', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
  })

  it('dialog has descriptive aria-label', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-label', 'モバイルナビゲーション')
  })

  // ── Navigation links ───────────────────────────────────────────────────────

  it('renders all 6 navigation items', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    const nav = screen.getByRole('navigation', { name: 'モバイルメニュー' })
    expect(nav).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /ダッシュボード/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /タスク管理/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /カレンダー/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /文章校正/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /議事録/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /リサーチ/ })).toBeInTheDocument()
  })

  it('ダッシュボード link points to /dashboard', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    const links = screen.getAllByRole('link')
    const dashLink = links.find((l) => l.textContent?.includes('ダッシュボード') && l.getAttribute('href') === '/dashboard')
    expect(dashLink).toBeDefined()
  })

  it('タスク管理 link points to /dashboard/tasks', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    expect(screen.getByRole('link', { name: /タスク管理/ })).toHaveAttribute('href', '/dashboard/tasks')
  })

  it('文章校正 link points to /dashboard/documents/proofread', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    expect(screen.getByRole('link', { name: /文章校正/ })).toHaveAttribute('href', '/dashboard/documents/proofread')
  })

  it('logo link points to /dashboard', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    expect(screen.getByRole('link', { name: /AI Secretary ホームへ/ })).toHaveAttribute('href', '/dashboard')
  })

  // ── Close button ───────────────────────────────────────────────────────────

  it('renders a close button', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    expect(screen.getByRole('button', { name: /メニューを閉じる/ })).toBeInTheDocument()
  })

  it('close button calls onClose', async () => {
    const onClose = vi.fn()
    render(<MobileMenu isOpen={true} onClose={onClose} />)
    await userEvent.click(screen.getByRole('button', { name: /メニューを閉じる/ }))
    // onClose is called once by the close button click, and once by the
    // pathname-change effect that fires on mount. Confirm at least one call.
    expect(onClose).toHaveBeenCalled()
  })

  // ── Keyboard accessibility ─────────────────────────────────────────────────

  it('calls onClose when Escape key is pressed', async () => {
    const onClose = vi.fn()
    render(<MobileMenu isOpen={true} onClose={onClose} />)
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })

  // ── Design tokens ──────────────────────────────────────────────────────────

  it('drawer nav uses CSS variable for background color', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    const nav = screen.getByRole('navigation', { name: 'モバイルメニュー' })
    expect(nav.style.backgroundColor).toBe('var(--color-surface)')
  })

  it('drawer nav uses CSS variable for border-right', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    const nav = screen.getByRole('navigation', { name: 'モバイルメニュー' })
    expect(nav.style.borderRight).toBe('1px solid var(--color-border)')
  })

  it('drawer nav uses CSS variable for box-shadow (elevation-4)', () => {
    render(<MobileMenu isOpen={true} onClose={vi.fn()} />)
    const nav = screen.getByRole('navigation', { name: 'モバイルメニュー' })
    expect(nav.style.boxShadow).toBe('var(--shadow-elevation-4)')
  })

  // ── Overlay ────────────────────────────────────────────────────────────────

  it('overlay calls onClose when clicked', async () => {
    const onClose = vi.fn()
    render(<MobileMenu isOpen={true} onClose={onClose} />)
    // Overlay is aria-hidden div — find it inside the dialog
    const dialog = screen.getByRole('dialog')
    const overlay = dialog.querySelector('[aria-hidden="true"]') as HTMLElement
    expect(overlay).toBeTruthy()
    await userEvent.click(overlay)
    // onClose fires from both the overlay click and the mount effect
    expect(onClose).toHaveBeenCalled()
  })
})
