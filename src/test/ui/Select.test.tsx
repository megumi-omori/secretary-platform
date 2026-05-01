import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Select } from '@/components/ui/Select'

const options = [
  { value: 'apple', label: 'Apple' },
  { value: 'banana', label: 'Banana' },
  { value: 'cherry', label: 'Cherry', disabled: true },
]

describe('Select', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('renders a combobox button', () => {
    render(<Select options={options} />)
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('renders placeholder by default', () => {
    render(<Select options={options} />)
    expect(screen.getByRole('combobox')).toHaveTextContent('Select an option...')
  })

  it('renders custom placeholder', () => {
    render(<Select options={options} placeholder="Choose..." />)
    expect(screen.getByRole('combobox')).toHaveTextContent('Choose...')
  })

  it('renders label when provided', () => {
    render(<Select options={options} label="Fruit" />)
    expect(screen.getByText('Fruit')).toBeInTheDocument()
  })

  // ── Design tokens ──────────────────────────────────────────────────────────

  it('trigger uses design-token CSS variables for styling', () => {
    render(<Select options={options} />)
    const trigger = screen.getByRole('combobox')
    // The component intentionally sets background:'none' as a shorthand reset
    // (so the button default style is cleared) while setting backgroundColor
    // separately. jsdom collapses these, so we verify other design tokens instead.
    expect(trigger.style.borderRadius).toBe('var(--radius-lg)')
    expect(trigger.style.border).toContain('var(--color-border)')
    expect(trigger.style.minHeight).toBe('44px')
  })

  it('trigger uses CSS variable for border-radius', () => {
    render(<Select options={options} />)
    const trigger = screen.getByRole('combobox')
    expect(trigger.style.borderRadius).toBe('var(--radius-lg)')
  })

  // ── Opening / closing ──────────────────────────────────────────────────────

  it('dropdown is not visible initially', () => {
    render(<Select options={options} />)
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  it('opens listbox when trigger is clicked', async () => {
    render(<Select options={options} />)
    await userEvent.click(screen.getByRole('combobox'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('trigger has aria-expanded=true when open', async () => {
    render(<Select options={options} />)
    await userEvent.click(screen.getByRole('combobox'))
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'true')
  })

  it('trigger has aria-expanded=false when closed', () => {
    render(<Select options={options} />)
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false')
  })

  it('closes when Escape key is pressed', async () => {
    render(<Select options={options} />)
    await userEvent.click(screen.getByRole('combobox'))
    expect(screen.getByRole('listbox')).toBeInTheDocument()
    await userEvent.keyboard('{Escape}')
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    })
  })

  // ── Selection ─────────────────────────────────────────────────────────────

  it('calls onChange when an option is selected', async () => {
    const onChange = vi.fn()
    render(<Select options={options} onChange={onChange} />)
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(screen.getByRole('option', { name: 'Apple' }))
    expect(onChange).toHaveBeenCalledWith('apple')
  })

  it('closes dropdown after single selection', async () => {
    const onChange = vi.fn()
    render(<Select options={options} onChange={onChange} />)
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(screen.getByRole('option', { name: 'Apple' }))
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    })
  })

  it('displays selected option label in trigger', async () => {
    render(<Select options={options} value="banana" onChange={vi.fn()} />)
    expect(screen.getByRole('combobox')).toHaveTextContent('Banana')
  })

  it('marks selected option as aria-selected=true', async () => {
    render(<Select options={options} value="apple" onChange={vi.fn()} />)
    await userEvent.click(screen.getByRole('combobox'))
    expect(screen.getByRole('option', { name: 'Apple' })).toHaveAttribute('aria-selected', 'true')
  })

  it('disabled option cannot be selected', async () => {
    const onChange = vi.fn()
    render(<Select options={options} onChange={onChange} />)
    await userEvent.click(screen.getByRole('combobox'))
    const disabledOpt = screen.getByRole('option', { name: 'Cherry' })
    expect(disabledOpt).toBeDisabled()
  })

  // ── Multiple selection ─────────────────────────────────────────────────────

  it('multiple mode does not close after selection', async () => {
    const onChange = vi.fn()
    render(<Select options={options} multiple onChange={onChange} />)
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(screen.getByRole('option', { name: 'Apple' }))
    expect(screen.getByRole('listbox')).toBeInTheDocument()
  })

  it('multiple mode passes array to onChange', async () => {
    const onChange = vi.fn()
    render(<Select options={options} multiple value={[]} onChange={onChange} />)
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.click(screen.getByRole('option', { name: 'Apple' }))
    expect(onChange).toHaveBeenCalledWith(['apple'])
  })

  // ── Error state ────────────────────────────────────────────────────────────

  it('renders error message when error prop is provided', () => {
    render(<Select options={options} error="Selection required" />)
    expect(screen.getByRole('alert')).toHaveTextContent('Selection required')
  })

  it('sets aria-invalid when error is provided', () => {
    render(<Select options={options} error="Required" />)
    expect(screen.getByRole('combobox')).toHaveAttribute('aria-invalid', 'true')
  })

  // ── Disabled ──────────────────────────────────────────────────────────────

  it('disabled select does not open dropdown', async () => {
    render(<Select options={options} disabled />)
    await userEvent.click(screen.getByRole('combobox'))
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
  })

  // ── Search filtering ───────────────────────────────────────────────────────

  it('filters options when typing in search box', async () => {
    render(<Select options={options} />)
    await userEvent.click(screen.getByRole('combobox'))
    const search = screen.getByRole('textbox', { name: /search options/i })
    await userEvent.type(search, 'ban')
    expect(screen.queryByRole('option', { name: 'Apple' })).not.toBeInTheDocument()
    expect(screen.getByRole('option', { name: 'Banana' })).toBeInTheDocument()
  })

  it('shows "No options found" when search matches nothing', async () => {
    render(<Select options={options} />)
    await userEvent.click(screen.getByRole('combobox'))
    await userEvent.type(screen.getByRole('textbox', { name: /search options/i }), 'zzz')
    expect(screen.getByText('No options found')).toBeInTheDocument()
  })
})
