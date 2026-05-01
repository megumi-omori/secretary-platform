import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import LandingPage from '@/app/page'

describe('Landing Page (/)', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders without crashing', () => {
    render(<LandingPage />)
    expect(document.body).toBeTruthy()
  })

  it('renders the hero heading', () => {
    render(<LandingPage />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading).toBeInTheDocument()
    expect(heading.textContent).toContain('AI秘書')
  })

  it('renders site navigation with label', () => {
    render(<LandingPage />)
    expect(screen.getByRole('navigation', { name: 'サイトナビゲーション' })).toBeInTheDocument()
  })

  it('renders footer with role="contentinfo"', () => {
    render(<LandingPage />)
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
  })

  // ── Feature sections ───────────────────────────────────────────────────────

  it('renders features section heading', () => {
    render(<LandingPage />)
    expect(screen.getByRole('heading', { name: '業務を自動化する4つの機能' })).toBeInTheDocument()
  })

  it('renders all 4 feature cards', () => {
    render(<LandingPage />)
    expect(screen.getByText('タスク管理')).toBeInTheDocument()
    expect(screen.getByText('文章校正')).toBeInTheDocument()
    expect(screen.getByText('議事録自動生成')).toBeInTheDocument()
    expect(screen.getByText('リサーチ支援')).toBeInTheDocument()
  })

  // ── CTA links ──────────────────────────────────────────────────────────────

  it('ダッシュボードへ CTA link points to /dashboard', () => {
    render(<LandingPage />)
    // Multiple dashboard links exist — at least one should link to /dashboard
    const dashLinks = screen.getAllByRole('link').filter(
      (l) => l.getAttribute('href') === '/dashboard'
    )
    expect(dashLinks.length).toBeGreaterThan(0)
  })

  it('"無料で始める" button is present', () => {
    render(<LandingPage />)
    expect(screen.getByRole('button', { name: /無料でダッシュボードを始める/i })).toBeInTheDocument()
  })

  it('"デモを見る" button is present', () => {
    render(<LandingPage />)
    expect(screen.getByRole('button', { name: /デモを見る/i })).toBeInTheDocument()
  })

  // ── Highlights list ────────────────────────────────────────────────────────

  it('renders highlights list with accessible label', () => {
    render(<LandingPage />)
    expect(screen.getByRole('list', { name: /主な特徴/ })).toBeInTheDocument()
  })

  it('renders 4 highlight items', () => {
    render(<LandingPage />)
    const list = screen.getByRole('list', { name: /主な特徴/ })
    expect(list.querySelectorAll('li')).toHaveLength(4)
  })

  // ── Design tokens — no raw hex values ─────────────────────────────────────

  it('page wrapper uses CSS variable for background color', () => {
    const { container } = render(<LandingPage />)
    // The root div should use var(--color-background)
    const rootDiv = container.firstChild as HTMLElement
    expect(rootDiv.style.backgroundColor).toBe('var(--color-background)')
  })

  it('hero heading uses CSS variable for foreground color', () => {
    render(<LandingPage />)
    const heading = screen.getByRole('heading', { level: 1 })
    expect(heading.style.color).toBe('var(--color-foreground)')
  })

  // ── Sections ──────────────────────────────────────────────────────────────

  it('renders CTA section heading "今すぐ始めましょう"', () => {
    render(<LandingPage />)
    expect(screen.getByRole('heading', { name: '今すぐ始めましょう' })).toBeInTheDocument()
  })

  // ── Accessibility ──────────────────────────────────────────────────────────

  it('hero section is labelled by hero-heading id', () => {
    render(<LandingPage />)
    const heroSection = document.querySelector('[aria-labelledby="hero-heading"]')
    expect(heroSection).toBeTruthy()
    const headingEl = document.getElementById('hero-heading')
    expect(headingEl).toBeTruthy()
  })

  it('features section is labelled by features-heading id', () => {
    render(<LandingPage />)
    const featuresSection = document.querySelector('[aria-labelledby="features-heading"]')
    expect(featuresSection).toBeTruthy()
  })
})
