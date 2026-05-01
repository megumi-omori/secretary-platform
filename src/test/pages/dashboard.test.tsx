import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { usePathname } from 'next/navigation'
import DashboardPage from '@/app/dashboard/page'

describe('Dashboard Page (/dashboard)', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders without crashing', () => {
    render(<DashboardPage />)
    expect(document.body).toBeTruthy()
  })

  it('renders greeting heading', () => {
    const { container } = render(<DashboardPage />)
    const heading = container.querySelector('#greeting-heading')
    expect(heading).toBeTruthy()
    expect(heading?.tagName).toBe('H2')
  })

  it('greeting section contains Megumi さん', () => {
    render(<DashboardPage />)
    expect(screen.getByText(/Megumi さん/)).toBeInTheDocument()
  })

  // ── Stats section ──────────────────────────────────────────────────────────

  it('renders stats section heading', () => {
    render(<DashboardPage />)
    expect(document.getElementById('stats-heading')).toBeTruthy()
  })

  it('renders 4 stat cards', () => {
    render(<DashboardPage />)
    expect(screen.getByText('タスク完了数')).toBeInTheDocument()
    expect(screen.getByText('今日の予定')).toBeInTheDocument()
    expect(screen.getByText('校正済み文書')).toBeInTheDocument()
    expect(screen.getByText('リサーチ数')).toBeInTheDocument()
  })

  // ── Quick actions ──────────────────────────────────────────────────────────

  it('renders quick actions section', () => {
    render(<DashboardPage />)
    expect(document.getElementById('quick-actions-heading')).toBeTruthy()
  })

  it('renders タスクを追加 quick action button', () => {
    render(<DashboardPage />)
    expect(screen.getByRole('button', { name: /タスクを追加/ })).toBeInTheDocument()
  })

  it('renders 文章を校正 quick action button', () => {
    render(<DashboardPage />)
    expect(screen.getByRole('button', { name: /文章を校正/ })).toBeInTheDocument()
  })

  it('renders 議事録を作成 quick action button', () => {
    render(<DashboardPage />)
    expect(screen.getByRole('button', { name: /議事録を作成/ })).toBeInTheDocument()
  })

  it('renders リサーチ開始 quick action button', () => {
    render(<DashboardPage />)
    expect(screen.getByRole('button', { name: /リサーチ開始/ })).toBeInTheDocument()
  })

  it('タスクを追加 link points to /dashboard/tasks', () => {
    render(<DashboardPage />)
    const links = screen.getAllByRole('link')
    const taskLink = links.find((l) => l.getAttribute('href') === '/dashboard/tasks')
    expect(taskLink).toBeDefined()
  })

  it('文章を校正 link points to /dashboard/documents/proofread', () => {
    render(<DashboardPage />)
    const links = screen.getAllByRole('link')
    const proofLink = links.find((l) => l.getAttribute('href') === '/dashboard/documents/proofread')
    expect(proofLink).toBeDefined()
  })

  // ── Recent activity ────────────────────────────────────────────────────────

  it('renders recent activity section', () => {
    render(<DashboardPage />)
    expect(document.getElementById('activity-heading')).toBeTruthy()
  })

  it('shows empty state message for activities', () => {
    render(<DashboardPage />)
    expect(screen.getByText('まだアクティビティはありません')).toBeInTheDocument()
  })

  it('すべて表示 link points to /dashboard/tasks', () => {
    render(<DashboardPage />)
    const link = screen.getByRole('link', { name: 'すべて表示' })
    expect(link).toHaveAttribute('href', '/dashboard/tasks')
  })

  // ── Design tokens ──────────────────────────────────────────────────────────

  it('does not contain raw hex color values in style attributes', () => {
    const { container } = render(<DashboardPage />)
    // Scan all style attributes for raw hex codes like #111 or #0A84FF
    const allElements = container.querySelectorAll('*')
    const hexPattern = /#[0-9a-fA-F]{3,8}(?![a-fA-F0-9])/

    let hexFound = false
    let hexFoundIn = ''
    allElements.forEach((el) => {
      const style = (el as HTMLElement).getAttribute('style') ?? ''
      if (hexPattern.test(style)) {
        hexFound = true
        hexFoundIn = style
      }
    })
    expect(hexFound, `Found raw hex color in style: ${hexFoundIn}`).toBe(false)
  })
})
