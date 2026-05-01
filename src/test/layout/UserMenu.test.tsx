import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { UserMenu } from '@/components/layout/UserMenu'

describe('UserMenu', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders the trigger button', () => {
    render(<UserMenu />)
    expect(screen.getByRole('button', { name: /ユーザーメニューを開く/ })).toBeInTheDocument()
  })

  it('trigger shows user initials', () => {
    render(<UserMenu userName="John Doe" />)
    expect(screen.getByRole('button', { name: /ユーザーメニューを開く/ })).toHaveTextContent('JD')
  })

  it('trigger uses CSS variable for background (primary)', () => {
    render(<UserMenu userName="John" />)
    const btn = screen.getByRole('button', { name: /ユーザーメニューを開く/ })
    expect(btn.style.backgroundColor).toBe('var(--color-primary)')
  })

  it('menu is closed by default', () => {
    render(<UserMenu />)
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
  })

  it('trigger has aria-expanded=false when menu is closed', () => {
    render(<UserMenu />)
    expect(screen.getByRole('button', { name: /ユーザーメニューを開く/ })).toHaveAttribute('aria-expanded', 'false')
  })

  // ── Opening ────────────────────────────────────────────────────────────────

  it('opens menu when trigger is clicked', async () => {
    render(<UserMenu />)
    await userEvent.click(screen.getByRole('button', { name: /ユーザーメニューを開く/ }))
    expect(screen.getByRole('menu')).toBeInTheDocument()
  })

  it('trigger has aria-expanded=true when menu is open', async () => {
    render(<UserMenu />)
    await userEvent.click(screen.getByRole('button', { name: /ユーザーメニューを開く/ }))
    expect(screen.getByRole('button', { name: /ユーザーメニューを開く/ })).toHaveAttribute('aria-expanded', 'true')
  })

  it('trigger has aria-haspopup="menu"', () => {
    render(<UserMenu />)
    expect(screen.getByRole('button', { name: /ユーザーメニューを開く/ })).toHaveAttribute('aria-haspopup', 'menu')
  })

  // ── Menu contents ──────────────────────────────────────────────────────────

  it('menu shows user name', async () => {
    render(<UserMenu userName="Taro Yamada" />)
    await userEvent.click(screen.getByRole('button', { name: /ユーザーメニューを開く/ }))
    expect(screen.getByText('Taro Yamada')).toBeInTheDocument()
  })

  it('menu shows user email when provided', async () => {
    render(<UserMenu userName="Taro" userEmail="taro@test.com" />)
    await userEvent.click(screen.getByRole('button', { name: /ユーザーメニューを開く/ }))
    expect(screen.getByText('taro@test.com')).toBeInTheDocument()
  })

  it('menu contains profile link pointing to /dashboard/profile', async () => {
    render(<UserMenu />)
    await userEvent.click(screen.getByRole('button', { name: /ユーザーメニューを開く/ }))
    const profileLink = screen.getByRole('menuitem', { name: /プロフィール設定/ })
    expect(profileLink).toHaveAttribute('href', '/dashboard/profile')
  })

  it('menu contains settings link pointing to /dashboard/settings', async () => {
    render(<UserMenu />)
    await userEvent.click(screen.getByRole('button', { name: /ユーザーメニューを開く/ }))
    // "プロフィール設定" and "設定" both match /設定/ — use exact text "設定"
    const allMenuItems = screen.getAllByRole('menuitem')
    const settingsLink = allMenuItems.find(
      (el) => el.textContent?.trim() === '設定'
    )
    expect(settingsLink).toBeDefined()
    expect(settingsLink).toHaveAttribute('href', '/dashboard/settings')
  })

  it('menu contains logout button', async () => {
    render(<UserMenu />)
    await userEvent.click(screen.getByRole('button', { name: /ユーザーメニューを開く/ }))
    expect(screen.getByRole('menuitem', { name: /ログアウト/ })).toBeInTheDocument()
  })

  // ── Design tokens in menu ──────────────────────────────────────────────────

  it('menu uses CSS variable for background color', async () => {
    render(<UserMenu />)
    await userEvent.click(screen.getByRole('button', { name: /ユーザーメニューを開く/ }))
    const menu = screen.getByRole('menu')
    expect(menu.style.backgroundColor).toBe('var(--color-surface-elevated)')
  })

  it('menu uses CSS variable for border-radius', async () => {
    render(<UserMenu />)
    await userEvent.click(screen.getByRole('button', { name: /ユーザーメニューを開く/ }))
    const menu = screen.getByRole('menu')
    expect(menu.style.borderRadius).toBe('var(--radius-xl)')
  })

  // ── Closing ────────────────────────────────────────────────────────────────

  it('closes menu when Escape key is pressed', async () => {
    render(<UserMenu />)
    await userEvent.click(screen.getByRole('button', { name: /ユーザーメニューを開く/ }))
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })
  })

  it('closes menu when clicking outside', async () => {
    render(
      <div>
        <UserMenu />
        <button>Outside</button>
      </div>
    )
    await userEvent.click(screen.getByRole('button', { name: /ユーザーメニューを開く/ }))
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Outside' }))
    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })
  })

  it('closes menu when trigger is clicked again (toggle)', async () => {
    render(<UserMenu />)
    const trigger = screen.getByRole('button', { name: /ユーザーメニューを開く/ })
    await userEvent.click(trigger)
    expect(screen.getByRole('menu')).toBeInTheDocument()
    await userEvent.click(trigger)
    await waitFor(() => {
      expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    })
  })
})
