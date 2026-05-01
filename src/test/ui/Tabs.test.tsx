import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Tabs, TabItem } from '@/components/ui/Tabs'

const tabs: TabItem[] = [
  { id: 'tab1', label: 'Tab One' },
  { id: 'tab2', label: 'Tab Two' },
  { id: 'tab3', label: 'Tab Three', disabled: true },
]

describe('Tabs', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders all tabs', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} />)
    expect(screen.getByRole('tab', { name: 'Tab One' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Tab Two' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Tab Three' })).toBeInTheDocument()
  })

  it('renders a tablist', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} />)
    expect(screen.getByRole('tablist')).toBeInTheDocument()
  })

  it('tablist has aria-label', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} aria-label="Page tabs" />)
    expect(screen.getByRole('tablist')).toHaveAttribute('aria-label', 'Page tabs')
  })

  // ── ARIA ───────────────────────────────────────────────────────────────────

  it('active tab has aria-selected=true', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} />)
    expect(screen.getByRole('tab', { name: 'Tab One' })).toHaveAttribute('aria-selected', 'true')
  })

  it('inactive tab has aria-selected=false', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} />)
    expect(screen.getByRole('tab', { name: 'Tab Two' })).toHaveAttribute('aria-selected', 'false')
  })

  it('disabled tab has aria-disabled=true', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} />)
    expect(screen.getByRole('tab', { name: 'Tab Three' })).toHaveAttribute('aria-disabled', 'true')
  })

  it('disabled tab is actually disabled', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} />)
    expect(screen.getByRole('tab', { name: 'Tab Three' })).toBeDisabled()
  })

  // ── Interaction ────────────────────────────────────────────────────────────

  it('calls onChange with tab id when a tab is clicked', async () => {
    const onChange = vi.fn()
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={onChange} />)
    await userEvent.click(screen.getByRole('tab', { name: 'Tab Two' }))
    expect(onChange).toHaveBeenCalledWith('tab2')
  })

  it('does not call onChange for disabled tab', async () => {
    const onChange = vi.fn()
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={onChange} />)
    await userEvent.click(screen.getByRole('tab', { name: 'Tab Three' }))
    expect(onChange).not.toHaveBeenCalled()
  })

  // ── Design tokens ──────────────────────────────────────────────────────────

  it('underline variant active tab uses primary color CSS variable', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} variant="underline" />)
    const activeTab = screen.getByRole('tab', { name: 'Tab One' })
    expect(activeTab.style.color).toBe('var(--color-primary)')
  })

  it('pill variant container uses CSS variable for background', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} variant="pill" />)
    const tablist = screen.getByRole('tablist')
    expect(tablist.style.backgroundColor).toBe('var(--color-surface-elevated)')
  })

  // ── Variants ──────────────────────────────────────────────────────────────

  it('renders underline variant without crashing', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} variant="underline" />)
    expect(screen.getByRole('tablist')).toBeInTheDocument()
  })

  it('renders pill variant without crashing', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} variant="pill" />)
    expect(screen.getByRole('tablist')).toBeInTheDocument()
  })

  // ── Badge ─────────────────────────────────────────────────────────────────

  it('renders badge count when provided', () => {
    const tabsWithBadge: TabItem[] = [{ id: 't1', label: 'Inbox', badge: 5 }]
    render(<Tabs tabs={tabsWithBadge} activeTab="t1" onChange={vi.fn()} />)
    expect(screen.getByText('5')).toBeInTheDocument()
  })

  it('badge has accessible aria-label', () => {
    const tabsWithBadge: TabItem[] = [{ id: 't1', label: 'Inbox', badge: 5 }]
    render(<Tabs tabs={tabsWithBadge} activeTab="t1" onChange={vi.fn()} />)
    expect(screen.getByLabelText('5 notifications')).toBeInTheDocument()
  })

  // ── Keyboard accessibility ─────────────────────────────────────────────────

  it('tab buttons are focusable', () => {
    render(<Tabs tabs={tabs} activeTab="tab1" onChange={vi.fn()} />)
    const activeTab = screen.getByRole('tab', { name: 'Tab One' })
    activeTab.focus()
    expect(document.activeElement).toBe(activeTab)
  })
})
