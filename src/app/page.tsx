'use client'

import React from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui'

// ── Icons ──────────────────────────────────────────────────────────────────────

function ArrowRightIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="5" y1="12" x2="19" y2="12" />
      <polyline points="12 5 19 12 12 19" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function LogoIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2z" />
      <path d="M12 6v6l4 2" />
    </svg>
  )
}

// ── Features data ──────────────────────────────────────────────────────────────

const features = [
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <polyline points="9 11 12 14 22 4" />
        <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
      </svg>
    ),
    title: 'タスク管理',
    description: 'AI が優先順位を自動整理。やることリストを効率的に管理します。',
    color: 'var(--color-success)',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
      </svg>
    ),
    title: '文章校正',
    description: '誤字・脱字を自動検出。プロ品質の文書を素早く仕上げます。',
    color: 'var(--color-secondary)',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
      </svg>
    ),
    title: '議事録自動生成',
    description: '会議の内容を自動でまとめ、決定事項とアクションアイテムを整理。',
    color: 'var(--color-accent)',
  },
  {
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="11" cy="11" r="8" />
        <line x1="21" y1="21" x2="16.65" y2="16.65" />
      </svg>
    ),
    title: 'リサーチ支援',
    description: '必要な情報を素早く収集・分析して、洞察レポートを生成します。',
    color: 'var(--color-warning)',
  },
]

const highlights = [
  'Apple HIG準拠の洗練されたデザイン',
  'AI による自動化でワークフローを最適化',
  'セキュアなデータ管理とプライバシー保護',
  'すべてのデバイスでシームレスに動作',
]

// ── Landing page ──────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'var(--color-background)',
        color: 'var(--color-foreground)',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Navigation */}
      <nav
        aria-label="サイトナビゲーション"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: 'var(--space-5) var(--space-8)',
          borderBottom: '1px solid var(--color-border-subtle)',
          backgroundColor: 'hsla(0, 0%, 7%, 0.8)',
          backdropFilter: 'blur(var(--blur-md)) saturate(180%)',
          WebkitBackdropFilter: 'blur(var(--blur-md)) saturate(180%)',
          position: 'sticky',
          top: 0,
          zIndex: 50,
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '40px',
              height: '40px',
              borderRadius: 'var(--radius-lg)',
              backgroundColor: 'var(--color-primary)',
              color: 'hsl(0, 0%, 100%)',
            }}
            aria-hidden="true"
          >
            <LogoIcon />
          </span>
          <span
            style={{
              fontSize: 'var(--text-headline)',
              fontWeight: 700,
              color: 'var(--color-foreground)',
              letterSpacing: 'var(--tracking-headline)',
            }}
          >
            AI Secretary
          </span>
        </div>

        {/* CTA */}
        <Link href="/dashboard" style={{ textDecoration: 'none' }}>
          <Button variant="primary" size="sm" rightIcon={<ArrowRightIcon />} aria-label="ダッシュボードへ移動">
            ダッシュボードへ
          </Button>
        </Link>
      </nav>

      {/* Hero section */}
      <section
        aria-labelledby="hero-heading"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          padding: 'var(--space-24) var(--space-8)',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* Background glow */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            top: '20%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: '600px',
            height: '600px',
            borderRadius: 'var(--radius-full)',
            background: 'radial-gradient(circle, color-mix(in srgb, var(--color-primary) 8%, transparent) 0%, transparent 70%)',
            pointerEvents: 'none',
          }}
        />

        {/* Badge */}
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 'var(--space-2)',
            padding: 'var(--space-2) var(--space-4)',
            borderRadius: 'var(--radius-full)',
            backgroundColor: 'color-mix(in srgb, var(--color-primary) 12%, transparent)',
            border: '1px solid color-mix(in srgb, var(--color-primary) 25%, transparent)',
            color: 'var(--color-primary)',
            fontSize: 'var(--text-footnote)',
            fontWeight: 600,
            letterSpacing: '0.04em',
            marginBottom: 'var(--space-8)',
          }}
          aria-label="最新バージョン利用可能"
        >
          <span
            style={{
              width: '6px',
              height: '6px',
              borderRadius: 'var(--radius-full)',
              backgroundColor: 'var(--color-primary)',
              flexShrink: 0,
            }}
            aria-hidden="true"
          />
          NEW — AI Secretary v1.0
        </div>

        {/* Heading */}
        <h1
          id="hero-heading"
          style={{
            fontSize: 'clamp(2.5rem, 8vw, var(--text-display-large))',
            lineHeight: 'var(--leading-display-large)',
            letterSpacing: 'var(--tracking-display-large)',
            fontWeight: 800,
            color: 'var(--color-foreground)',
            maxWidth: '800px',
            margin: '0 0 var(--space-6)',
          }}
        >
          あなただけの
          <br />
          <span style={{ color: 'var(--color-primary)' }}>AI秘書</span>
        </h1>

        {/* Subtext */}
        <p
          style={{
            fontSize: 'var(--text-title-3)',
            lineHeight: 'var(--leading-title-3)',
            color: 'var(--color-foreground-secondary)',
            maxWidth: '560px',
            margin: '0 0 var(--space-10)',
            fontWeight: 400,
          }}
        >
          タスク管理、文章校正、議事録生成、リサーチ — すべての業務を AI が自動化。
          あなたは本当に重要なことに集中できます。
        </p>

        {/* CTA buttons */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-4)',
            flexWrap: 'wrap',
            justifyContent: 'center',
          }}
        >
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <Button
              variant="primary"
              size="lg"
              rightIcon={<ArrowRightIcon />}
              aria-label="無料でダッシュボードを始める"
            >
              無料で始める
            </Button>
          </Link>
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <Button
              variant="secondary"
              size="lg"
              aria-label="デモを見る"
            >
              デモを見る
            </Button>
          </Link>
        </div>

        {/* Highlights */}
        <ul
          role="list"
          aria-label="主な特徴"
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 'var(--space-4) var(--space-6)',
            justifyContent: 'center',
            marginTop: 'var(--space-10)',
            padding: 0,
            listStyle: 'none',
          }}
        >
          {highlights.map((item) => (
            <li
              key={item}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                fontSize: 'var(--text-footnote)',
                color: 'var(--color-foreground-secondary)',
              }}
            >
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: '20px',
                  height: '20px',
                  borderRadius: 'var(--radius-full)',
                  backgroundColor: 'color-mix(in srgb, var(--color-success) 15%, transparent)',
                  color: 'var(--color-success)',
                  flexShrink: 0,
                }}
                aria-hidden="true"
              >
                <CheckIcon />
              </span>
              {item}
            </li>
          ))}
        </ul>
      </section>

      {/* Features section */}
      <section
        aria-labelledby="features-heading"
        style={{
          padding: 'var(--space-24) var(--space-8)',
          borderTop: '1px solid var(--color-border-subtle)',
        }}
      >
        <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-16)' }}>
            <p className="label-section" style={{ marginBottom: 'var(--space-3)' }}>
              機能
            </p>
            <h2
              id="features-heading"
              style={{
                fontSize: 'var(--text-title-1)',
                fontWeight: 700,
                color: 'var(--color-foreground)',
                letterSpacing: 'var(--tracking-title-1)',
                margin: 0,
              }}
            >
              業務を自動化する4つの機能
            </h2>
            <p
              style={{
                fontSize: 'var(--text-callout)',
                color: 'var(--color-foreground-secondary)',
                marginTop: 'var(--space-4)',
                maxWidth: '480px',
                marginLeft: 'auto',
                marginRight: 'auto',
              }}
            >
              AI Secretary は、あらゆる業務シーンで活躍する機能を備えています。
            </p>
          </div>

          {/* Feature grid */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
              gap: 'var(--space-5)',
            }}
          >
            {features.map((feature) => (
              <div
                key={feature.title}
                className="card-apple"
                style={{ padding: 'var(--space-6)' }}
              >
                <div
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: '48px',
                    height: '48px',
                    borderRadius: 'var(--radius-lg)',
                    backgroundColor: `color-mix(in srgb, ${feature.color} 15%, transparent)`,
                    color: feature.color,
                    marginBottom: 'var(--space-4)',
                  }}
                  aria-hidden="true"
                >
                  {feature.icon}
                </div>
                <h3
                  style={{
                    fontSize: 'var(--text-headline)',
                    fontWeight: 600,
                    color: 'var(--color-foreground)',
                    margin: '0 0 var(--space-2)',
                  }}
                >
                  {feature.title}
                </h3>
                <p
                  style={{
                    fontSize: 'var(--text-subheadline)',
                    color: 'var(--color-foreground-secondary)',
                    margin: 0,
                    lineHeight: 'var(--leading-subheadline)',
                  }}
                >
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA section */}
      <section
        aria-labelledby="cta-heading"
        style={{
          padding: 'var(--space-24) var(--space-8)',
          textAlign: 'center',
          borderTop: '1px solid var(--color-border-subtle)',
        }}
      >
        <div style={{ maxWidth: '560px', margin: '0 auto' }}>
          <h2
            id="cta-heading"
            style={{
              fontSize: 'var(--text-title-1)',
              fontWeight: 700,
              color: 'var(--color-foreground)',
              letterSpacing: 'var(--tracking-title-1)',
              margin: '0 0 var(--space-4)',
            }}
          >
            今すぐ始めましょう
          </h2>
          <p
            style={{
              fontSize: 'var(--text-callout)',
              color: 'var(--color-foreground-secondary)',
              margin: '0 0 var(--space-8)',
            }}
          >
            AI Secretary でワークフローを変革し、生産性を飛躍的に向上させましょう。
          </p>
          <Link href="/dashboard" style={{ textDecoration: 'none' }}>
            <Button
              variant="primary"
              size="lg"
              rightIcon={<ArrowRightIcon />}
              aria-label="ダッシュボードへ移動して始める"
            >
              ダッシュボードへ
            </Button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer
        role="contentinfo"
        style={{
          padding: 'var(--space-6) var(--space-8)',
          borderTop: '1px solid var(--color-border-subtle)',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            fontSize: 'var(--text-caption-1)',
            color: 'var(--color-foreground-tertiary)',
            margin: 0,
          }}
        >
          AI Secretary — Apple HIG準拠 · Next.js 15 + TypeScript + Tailwind CSS v3
        </p>
      </footer>
    </div>
  )
}
