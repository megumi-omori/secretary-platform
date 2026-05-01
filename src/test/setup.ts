import '@testing-library/jest-dom'

// Mock next/navigation
vi.mock('next/navigation', () => ({
  usePathname: vi.fn(() => '/dashboard'),
  useRouter: vi.fn(() => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  })),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}))

// Mock next/link — render as a plain <a> so href is testable
vi.mock('next/link', async (importOriginal: () => Promise<typeof import('next/link')>) => {
  const { createElement } = await import('react')
  return {
    ...await importOriginal(),
    default: ({
      href,
      children,
      ...props
    }: {
      href: string
      children: React.ReactNode
      [key: string]: unknown
    }) => createElement('a', { href, ...props }, children),
  }
})

// Mock ReactDOM.createPortal to render children inline in tests
vi.mock('react-dom', async (importOriginal: () => Promise<typeof import('react-dom')>) => {
  const actual = await importOriginal()
  return {
    ...actual,
    createPortal: (children: React.ReactNode) => children,
  }
})
