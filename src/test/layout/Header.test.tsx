import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Header } from '@/components/layout/Header'

// signOut はブラウザAPIを使うためモック
vi.mock('@/lib/auth/auth', () => ({
  signOut: vi.fn().mockResolvedValue(undefined),
}))

describe('Header', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders a header element with role="banner"', () => {
    render(<Header />)
    expect(screen.getByRole('banner')).toBeInTheDocument()
  })

  it('renders the search button', () => {
    render(<Header />)
    expect(screen.getByRole('button', { name: '検索' })).toBeInTheDocument()
  })

  // ── Account info ───────────────────────────────────────────────────────────

  it('displays first name with さん suffix', () => {
    render(<Header userName="Megumi Omori" userEmail="megumi@example.com" />)
    expect(screen.getByText('Megumi さん')).toBeInTheDocument()
  })

  it('displays user email', () => {
    render(<Header userName="Megumi Omori" userEmail="megumi@example.com" />)
    expect(screen.getByText('megumi@example.com')).toBeInTheDocument()
  })

  it('shows initials from full name', () => {
    render(<Header userName="Megumi Omori" />)
    expect(screen.getByText('MO')).toBeInTheDocument()
  })

  it('shows initials from single name', () => {
    render(<Header userName="Megumi" />)
    expect(screen.getByText('M')).toBeInTheDocument()
  })

  it('shows ? when no userName is given', () => {
    render(<Header />)
    expect(screen.getByText('?')).toBeInTheDocument()
  })

  // ── Dropdown ───────────────────────────────────────────────────────────────

  it('logout button is not visible by default', () => {
    render(<Header userName="Megumi Omori" />)
    expect(screen.queryByRole('menuitem', { name: /ログアウト/ })).not.toBeInTheDocument()
  })

  it('shows logout button on hover', async () => {
    render(<Header userName="Megumi Omori" />)
    await userEvent.hover(screen.getByRole('button', { name: /アカウントメニュー/ }))
    expect(screen.getByRole('menuitem', { name: /ログアウト/ })).toBeInTheDocument()
  })

  it('hides logout button after mouse leave', async () => {
    render(<Header userName="Megumi Omori" />)
    await userEvent.hover(screen.getByRole('button', { name: /アカウントメニュー/ }))
    await userEvent.unhover(screen.getByRole('button', { name: /アカウントメニュー/ }))
    // 120ms タイマーのため少し待つ
    await new Promise((r) => setTimeout(r, 200))
    expect(screen.queryByRole('menuitem', { name: /ログアウト/ })).not.toBeInTheDocument()
  })

  // ── Design tokens ──────────────────────────────────────────────────────────

  it('header uses CSS variable for border-bottom', () => {
    render(<Header />)
    const header = screen.getByRole('banner')
    expect(header.style.borderBottom).toBe('1px solid var(--color-separator)')
  })
})
