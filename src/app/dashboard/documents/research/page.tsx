'use client'

import React, { useState } from 'react'
import { Alert } from '@/components/ui'
import { ResearchInput } from '@/components/research/ResearchInput'
import { ResearchProgress } from '@/components/research/ResearchProgress'
import { ResearchResult } from '@/components/research/ResearchResult'
import { SourcesList } from '@/components/research/SourcesList'
import { ResearchHistory } from '@/components/research/ResearchHistory'
import { useResearch } from '@/hooks/research/useResearch'
import { useResearchHistory } from '@/hooks/research/useResearchHistory'
import type { ResearchDocument } from '@/types/research'

type View = 'search' | 'processing' | 'result'

function ArrowLeftIcon() {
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
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  )
}

export default function ResearchPage() {
  const [view, setView] = useState<View>('search')
  const [currentQuery, setCurrentQuery] = useState('')
  const [currentDocument, setCurrentDocument] = useState<ResearchDocument | null>(null)

  const { loading, error, executeResearch } = useResearch()
  const {
    history,
    loading: historyLoading,
    error: historyError,
    fetchHistory,
    deleteResearch,
  } = useResearchHistory()

  // Fetch history on mount
  React.useEffect(() => {
    fetchHistory()
  }, [fetchHistory])

  async function handleSearch(query: string) {
    setCurrentQuery(query)
    setView('processing')

    const result = await executeResearch(query)

    if (result) {
      setCurrentDocument(result)
      setView('result')
      // Refresh history to include new result
      fetchHistory()
    } else {
      // On error, go back to search view
      setView('search')
    }
  }

  function handleSelectHistory(doc: ResearchDocument) {
    setCurrentDocument(doc)
    setCurrentQuery(doc.metadata.query)
    setView('result')
  }

  async function handleDeleteHistory(id: string) {
    await deleteResearch(id)
    // If we're viewing the deleted document, go back to search
    if (currentDocument?.id === id) {
      setCurrentDocument(null)
      setView('search')
    }
  }

  function handleBackToSearch() {
    setView('search')
    setCurrentDocument(null)
    setCurrentQuery('')
  }

  return (
    <div
      style={{
        padding: 'var(--space-8)',
        maxWidth: '800px',
        margin: '0 auto',
      }}
    >
      {/* Page header */}
      <div style={{ marginBottom: 'var(--space-8)' }}>
        {view === 'result' ? (
          <button
            type="button"
            onClick={handleBackToSearch}
            aria-label="新しいリサーチに戻る"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              backgroundColor: 'transparent',
              border: 'none',
              color: 'var(--color-primary)',
              fontSize: 'var(--text-subheadline)',
              fontWeight: 600,
              cursor: 'pointer',
              padding: 'var(--space-2) 0',
              letterSpacing: 'var(--tracking-subheadline)',
              transition: 'color var(--duration-fast) var(--ease-apple)',
              marginBottom: 'var(--space-4)',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = 'var(--color-primary-hover)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = 'var(--color-primary)'
            }}
          >
            <ArrowLeftIcon />
            新しいリサーチ
          </button>
        ) : null}

        {view !== 'result' && (
          <>
            <h2
              style={{
                fontSize: 'var(--text-title-2)',
                fontWeight: 700,
                color: 'var(--color-foreground)',
                letterSpacing: 'var(--tracking-title-2)',
                margin: 0,
              }}
            >
              リサーチ
            </h2>
            <p
              style={{
                fontSize: 'var(--text-callout)',
                color: 'var(--color-foreground-secondary)',
                margin: 'var(--space-2) 0 0',
              }}
            >
              AIが情報を収集・分析して、洞察をまとめます。
            </p>
          </>
        )}
      </div>

      {/* Error alerts */}
      {error && view === 'search' && (
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <Alert variant="error" title="エラー" message={error} />
        </div>
      )}
      {historyError && (
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <Alert variant="error" title="エラー" message={historyError} />
        </div>
      )}

      {/* Search view */}
      {view === 'search' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          <ResearchInput onSearch={handleSearch} loading={loading} />
          <ResearchHistory
            history={history}
            loading={historyLoading}
            onSelect={handleSelectHistory}
            onDelete={handleDeleteHistory}
          />
        </div>
      )}

      {/* Processing view */}
      {view === 'processing' && <ResearchProgress query={currentQuery} />}

      {/* Result view */}
      {view === 'result' && currentDocument && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-8)' }}>
          <ResearchResult document={currentDocument} />
          <SourcesList sources={currentDocument.metadata.sources ?? []} />
        </div>
      )}
    </div>
  )
}
