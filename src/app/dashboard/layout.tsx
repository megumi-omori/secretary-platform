'use client'

import React, { useState } from 'react'
import { Sidebar } from '@/components/layout/Sidebar'
import { Header } from '@/components/layout/Header'
import { MobileMenu } from '@/components/layout/MobileMenu'

const USER_NAME = 'Megumi Omori'
const USER_EMAIL = 'megumi.omori0920.2@gmail.com'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div
      style={{
        display: 'flex',
        height: '100vh',
        backgroundColor: 'var(--color-background)',
        overflow: 'hidden',
      }}
    >
      {/* Mobile menu drawer (portal to body) */}
      <MobileMenu
        isOpen={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />

      {/* Desktop sidebar — hidden on mobile */}
      <div className="hidden md:block">
        <Sidebar userName={USER_NAME} userEmail={USER_EMAIL} />
      </div>

      {/* Main content area */}
      <div
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          overflow: 'hidden',
        }}
      >
        <Header
          onMenuClick={() => setMobileMenuOpen(true)}
          userName={USER_NAME}
          userEmail={USER_EMAIL}
        />

        <main
          id="main-content"
          tabIndex={-1}
          style={{
            flex: 1,
            overflowY: 'auto',
            backgroundColor: 'var(--color-background)',
          }}
        >
          {children}
        </main>
      </div>
    </div>
  )
}
