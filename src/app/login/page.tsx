'use client'

import React, { useState, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui'
import { Spinner } from '@/components/ui'
import { signInWithGoogle } from '@/lib/auth/auth'

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="currentColor"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="currentColor"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="currentColor"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  )
}

const ERROR_MESSAGES: Record<string, string> = {
  access_denied: 'Googleアカウントへのアクセスが拒否されました。',
  server_error: 'サーバーエラーが発生しました。しばらくしてから再試行してください。',
  default: 'ログインに失敗しました。再度お試しください。',
}

function LoginContent() {
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const searchParams = useSearchParams()

  const urlError = searchParams.get('error')
  const displayError = error ?? (urlError ? (ERROR_MESSAGES[urlError] ?? ERROR_MESSAGES.default) : null)

  async function handleGoogleSignIn() {
    setIsLoading(true)
    setError(null)
    try {
      await signInWithGoogle()
    } catch {
      setError(ERROR_MESSAGES.default)
      setIsLoading(false)
    }
  }

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-background)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'var(--space-6)',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '400px',
        }}
      >
        {/* Logo */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            marginBottom: 'var(--space-10)',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '56px',
              height: '56px',
              borderRadius: 'var(--radius-xl)',
              backgroundColor: 'var(--color-primary)',
              color: 'hsl(0, 0%, 100%)',
              marginBottom: 'var(--space-4)',
            }}
            aria-hidden="true"
          >
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z" />
              <path d="M12 6v6l4 2" />
            </svg>
          </div>
          <h1
            style={{
              fontSize: 'var(--text-title-2)',
              fontWeight: 700,
              color: 'var(--color-foreground)',
              letterSpacing: 'var(--tracking-title-2)',
              margin: '0 0 var(--space-2)',
            }}
          >
            AI Secretary
          </h1>
          <p
            style={{
              fontSize: 'var(--text-subheadline)',
              color: 'var(--color-foreground-secondary)',
              margin: 0,
            }}
          >
            アカウントにサインイン
          </p>
        </div>

        {/* Card */}
        <div
          className="card-apple"
          style={{ padding: 'var(--space-8)' }}
        >
          {/* Error message */}
          {displayError && (
            <div
              role="alert"
              style={{
                padding: 'var(--space-3) var(--space-4)',
                borderRadius: 'var(--radius-md)',
                backgroundColor: 'color-mix(in srgb, var(--color-destructive) 12%, transparent)',
                border: '1px solid color-mix(in srgb, var(--color-destructive) 30%, transparent)',
                color: 'var(--color-destructive)',
                fontSize: 'var(--text-footnote)',
                marginBottom: 'var(--space-6)',
                lineHeight: 'var(--leading-footnote)',
              }}
            >
              {displayError}
            </div>
          )}

          {/* Sign-in button */}
          <Button
            variant="secondary"
            size="lg"
            loading={isLoading}
            disabled={isLoading}
            leftIcon={isLoading ? undefined : <GoogleIcon />}
            onClick={handleGoogleSignIn}
            aria-label="Googleアカウントでサインイン"
            style={{ width: '100%' }}
          >
            {isLoading ? 'サインイン中...' : 'Googleでサインイン'}
          </Button>

          <p
            style={{
              fontSize: 'var(--text-caption-1)',
              color: 'var(--color-foreground-tertiary)',
              textAlign: 'center',
              margin: 'var(--space-5) 0 0',
              lineHeight: 'var(--leading-caption-1)',
            }}
          >
            続行することで、利用規約およびプライバシーポリシーに同意したものとみなされます。
          </p>
        </div>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div
          style={{
            minHeight: '100vh',
            backgroundColor: 'var(--color-background)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Spinner size="lg" aria-label="読み込み中" />
        </div>
      }
    >
      <LoginContent />
    </Suspense>
  )
}
