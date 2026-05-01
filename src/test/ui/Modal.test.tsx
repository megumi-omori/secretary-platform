import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Modal } from '@/components/ui/Modal'

// Helper to render Modal in open state (waits for mounted state)
async function renderModal(props: Partial<Parameters<typeof Modal>[0]> = {}) {
  const onClose = vi.fn()
  const result = render(
    <Modal isOpen={true} onClose={onClose} {...props}>
      <p>Modal content</p>
    </Modal>
  )
  // Modal uses useState(mounted) — tick once for mount effect
  await act(async () => {})
  return { ...result, onClose }
}

describe('Modal', () => {
  // ── Rendering ──────────────────────────────────────────────────────────────

  it('does not render when isOpen=false', () => {
    render(<Modal isOpen={false} onClose={vi.fn()}><p>content</p></Modal>)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('renders dialog when isOpen=true (after mount)', async () => {
    await renderModal()
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  it('renders children inside dialog', async () => {
    await renderModal()
    expect(screen.getByText('Modal content')).toBeInTheDocument()
  })

  it('renders title when provided', async () => {
    await renderModal({ title: 'Confirm Action' })
    expect(screen.getByText('Confirm Action')).toBeInTheDocument()
  })

  it('renders description when provided', async () => {
    await renderModal({ title: 'Title', description: 'Are you sure?' })
    expect(screen.getByText('Are you sure?')).toBeInTheDocument()
  })

  it('renders close button when title is provided', async () => {
    await renderModal({ title: 'My Modal' })
    expect(screen.getByRole('button', { name: /close dialog/i })).toBeInTheDocument()
  })

  // ── ARIA ───────────────────────────────────────────────────────────────────

  it('dialog has aria-modal="true"', async () => {
    await renderModal()
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true')
  })

  it('dialog is labelled by title via aria-labelledby', async () => {
    await renderModal({ title: 'My Title' })
    const dialog = screen.getByRole('dialog')
    const labelledById = dialog.getAttribute('aria-labelledby')
    expect(labelledById).toBeTruthy()
    const titleEl = document.getElementById(labelledById!)
    expect(titleEl).toHaveTextContent('My Title')
  })

  it('dialog is described by description via aria-describedby', async () => {
    await renderModal({ title: 'Title', description: 'A description' })
    const dialog = screen.getByRole('dialog')
    const descId = dialog.getAttribute('aria-describedby')
    expect(descId).toBeTruthy()
    const descEl = document.getElementById(descId!)
    expect(descEl).toHaveTextContent('A description')
  })

  // ── Design tokens ──────────────────────────────────────────────────────────

  it('dialog uses CSS variable for background color', async () => {
    await renderModal()
    const dialog = screen.getByRole('dialog')
    expect(dialog.style.backgroundColor).toBe('var(--color-surface)')
  })

  it('dialog uses CSS variable for border', async () => {
    await renderModal()
    const dialog = screen.getByRole('dialog')
    expect(dialog.style.border).toBe('1px solid var(--color-border)')
  })

  it('dialog uses CSS variable for box-shadow', async () => {
    await renderModal()
    const dialog = screen.getByRole('dialog')
    expect(dialog.style.boxShadow).toBe('var(--shadow-elevation-4)')
  })

  // ── Closing ────────────────────────────────────────────────────────────────

  it('calls onClose when close button is clicked', async () => {
    const { onClose } = await renderModal({ title: 'Modal' })
    await userEvent.click(screen.getByRole('button', { name: /close dialog/i }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when Escape key is pressed', async () => {
    const { onClose } = await renderModal()
    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('calls onClose when overlay is clicked', async () => {
    const { onClose } = await renderModal()
    const overlay = screen.getByRole('presentation')
    // Click directly on the overlay (not the dialog)
    fireEvent.click(overlay, { target: overlay })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('does not call onClose when clicking inside dialog', async () => {
    const { onClose } = await renderModal()
    await userEvent.click(screen.getByText('Modal content'))
    expect(onClose).not.toHaveBeenCalled()
  })

  // ── Sizes ──────────────────────────────────────────────────────────────────

  it.each(['sm', 'md', 'lg', 'full'] as const)('renders size=%s without crashing', async (size) => {
    await renderModal({ size })
    expect(screen.getByRole('dialog')).toBeInTheDocument()
  })

  // ── hideHeader ─────────────────────────────────────────────────────────────

  it('does not render header when hideHeader=true', async () => {
    await renderModal({ hideHeader: true, title: 'Hidden Header' })
    // Title should not appear
    expect(screen.queryByText('Hidden Header')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /close dialog/i })).not.toBeInTheDocument()
  })
})
