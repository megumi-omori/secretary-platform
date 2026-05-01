'use client'

import React, { useEffect, useState } from 'react'
import { Alert, Card, CardHeader, CardTitle, CardContent, Spinner } from '@/components/ui'
import type { DocumentType } from '@/types/document'
import { useProofread } from '@/hooks/documents/useProofread'
import { useWritingStyle } from '@/hooks/documents/useWritingStyle'
import { useProofreadHistory } from '@/hooks/documents/useProofreadHistory'
import { DocumentTypeSelector } from '@/components/documents/DocumentTypeSelector'
import { DocumentEditor } from '@/components/documents/DocumentEditor'
import { ProofreadResult } from '@/components/documents/ProofreadResult'
import { ProofreadHistory } from '@/components/documents/ProofreadHistory'
import { WritingStyleAnalyzer } from '@/components/documents/WritingStyleAnalyzer'

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{
        transform: open ? 'rotate(180deg)' : 'rotate(0deg)',
        transition: 'transform var(--duration-normal) var(--ease-apple)',
        flexShrink: 0,
      }}
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  )
}

export default function ProofreadPage() {
  const [content, setContent] = useState('')
  const [documentType, setDocumentType] = useState<DocumentType>('general')
  const [applyUserStyle, setApplyUserStyle] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)

  const { result, loading, error, saving, saved, proofread, save, reset } = useProofread()
  const { style, loading: styleLoading, analyzing, fetchStyle, analyzeText } = useWritingStyle()
  const {
    history,
    loading: historyLoading,
    fetchHistory,
    restoreItem,
  } = useProofreadHistory()

  useEffect(() => {
    fetchStyle()
    fetchHistory()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleSubmit() {
    proofread(content, documentType, applyUserStyle)
  }

  function handleRestore(restoredContent: string) {
    setContent(restoredContent)
    reset()
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleAnalyzeStyle() {
    analyzeText(result?.corrected ?? content)
  }

  async function handleSave() {
    await save()
    fetchHistory()
  }

  return (
    <div
      style={{
        padding: 'var(--space-8)',
        maxWidth: '1280px',
        margin: '0 auto',
      }}
    >
      {/* Page header */}
      <div style={{ marginBottom: 'var(--space-8)' }}>
        <h2
          style={{
            fontSize: 'var(--text-title-2)',
            fontWeight: 700,
            color: 'var(--color-foreground)',
            letterSpacing: 'var(--tracking-title-2)',
            margin: 0,
          }}
        >
          文章校正
        </h2>
        <p
          style={{
            fontSize: 'var(--text-callout)',
            color: 'var(--color-foreground-secondary)',
            margin: 'var(--space-2) 0 0',
          }}
        >
          AI が文章を校正して、品質を向上させます。
        </p>
      </div>

      {/* 2-column layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr minmax(280px, 320px)',
          gap: 'var(--space-6)',
          alignItems: 'start',
        }}
      >
        {/* Left column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', minWidth: 0 }}>
          {/* Error alert */}
          {error && (
            <Alert
              variant="error"
              title="校正エラー"
              message={error}
              dismissible
              onDismiss={reset}
            />
          )}

          {/* Editor card */}
          <Card elevated={1}>
            <CardHeader>
              <CardTitle as="h3">文章を入力</CardTitle>
            </CardHeader>
            <CardContent style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              <DocumentTypeSelector value={documentType} onChange={setDocumentType} />
              <DocumentEditor
                value={content}
                onChange={(v) => {
                  setContent(v)
                  if (result) reset()
                }}
                applyUserStyle={applyUserStyle}
                onApplyUserStyleChange={setApplyUserStyle}
                onSubmit={handleSubmit}
                loading={loading}
              />
            </CardContent>
          </Card>

          {/* Loading state */}
          {loading && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 'var(--space-3)',
                padding: 'var(--space-8)',
                borderRadius: 'var(--radius-2xl)',
                backgroundColor: 'var(--color-surface)',
                border: '1px solid var(--color-border)',
              }}
            >
              <Spinner size="md" aria-label="校正中" />
              <span
                style={{
                  fontSize: 'var(--text-body)',
                  color: 'var(--color-foreground-secondary)',
                }}
              >
                AI が文章を校正しています...
              </span>
            </div>
          )}

          {/* Result card */}
          {result && !loading && (
            <Card elevated={1}>
              <CardHeader>
                <CardTitle as="h3">校正結果</CardTitle>
              </CardHeader>
              <CardContent>
                <ProofreadResult
                  result={result}
                  onAnalyzeStyle={handleAnalyzeStyle}
                  analyzing={analyzing}
                  onSave={handleSave}
                  saving={saving}
                  saved={saved}
                />
              </CardContent>
            </Card>
          )}

          {/* History — collapsible */}
          <Card elevated={1}>
            {/* Collapsible header */}
            <button
              type="button"
              onClick={() => setHistoryOpen((v) => !v)}
              aria-expanded={historyOpen}
              aria-controls="proofread-history-panel"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                width: '100%',
                padding: 'var(--space-6)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--color-foreground)',
                borderBottom: historyOpen ? '1px solid var(--color-separator)' : 'none',
              }}
            >
              <span
                style={{
                  fontSize: 'var(--text-headline)',
                  fontWeight: 600,
                  letterSpacing: 'var(--tracking-headline)',
                }}
              >
                校正履歴
              </span>
              <ChevronIcon open={historyOpen} />
            </button>

            {historyOpen && (
              <div id="proofread-history-panel" style={{ padding: 'var(--space-4) var(--space-6) var(--space-6)' }}>
                <ProofreadHistory
                  history={history}
                  onRestore={handleRestore}
                  loading={historyLoading}
                />
              </div>
            )}
          </Card>
        </div>

        {/* Right column */}
        <div style={{ position: 'sticky', top: 'var(--space-8)' }}>
          <Card elevated={1}>
            <CardHeader>
              <CardTitle as="h3">あなたの文体</CardTitle>
            </CardHeader>
            <CardContent>
              <WritingStyleAnalyzer style={style} loading={styleLoading} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
