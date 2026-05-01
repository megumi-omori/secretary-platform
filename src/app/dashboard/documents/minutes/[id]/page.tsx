'use client'

import React, { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { Button, Alert, Card, CardContent, Spinner } from '@/components/ui'
import { MinutesDisplay } from '@/components/documents/MinutesDisplay'
import { MinutesEditor } from '@/components/documents/MinutesEditor'
import { MinutesExporter } from '@/components/documents/MinutesExporter'
import { useMinutes } from '@/hooks/documents/useMinutes'
import type { MinutesDocument, MinutesContent } from '@/types/minutes'

function ArrowLeftIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  )
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default function MinutesDetailPage({ params }: PageProps) {
  const { id } = use(params)
  const [document, setDocument] = useState<MinutesDocument | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [loadingDoc, setLoadingDoc] = useState(true)
  const [isEditing, setIsEditing] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const { getMinute, updateMinute } = useMinutes()

  useEffect(() => {
    let cancelled = false

    async function loadDocument() {
      setLoadingDoc(true)
      setLoadError(null)
      const doc = await getMinute(id)
      if (!cancelled) {
        if (doc) {
          setDocument(doc)
        } else {
          setLoadError('議事録が見つかりませんでした。')
        }
        setLoadingDoc(false)
      }
    }

    loadDocument()

    return () => {
      cancelled = true
    }
  }, [id, getMinute])

  const handleSave = async (updates: { title?: string; minutes?: MinutesContent }) => {
    setSaving(true)
    setSaveError(null)
    try {
      await updateMinute(id, updates)
      // Refresh document data
      const updated = await getMinute(id)
      if (updated) {
        setDocument(updated)
      }
      setIsEditing(false)
    } catch {
      setSaveError('保存に失敗しました。もう一度お試しください。')
    } finally {
      setSaving(false)
    }
  }

  if (loadingDoc) {
    return (
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '400px',
          padding: 'var(--space-8)',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 'var(--space-4)' }}>
          <Spinner size="lg" />
          <p style={{ fontSize: 'var(--text-body)', color: 'var(--color-foreground-secondary)', margin: 0 }}>
            読み込み中...
          </p>
        </div>
      </div>
    )
  }

  if (loadError || !document) {
    return (
      <div
        style={{
          padding: 'var(--space-8)',
          maxWidth: '1200px',
          margin: '0 auto',
        }}
      >
        <Alert
          variant="error"
          title="エラー"
          message={loadError ?? '議事録の読み込みに失敗しました。'}
        />
        <div style={{ marginTop: 'var(--space-6)' }}>
          <Link href="/dashboard/documents/minutes" style={{ textDecoration: 'none' }}>
            <Button variant="outline" leftIcon={<ArrowLeftIcon />}>
              一覧に戻る
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div
      style={{
        padding: 'var(--space-8)',
        maxWidth: '1200px',
        margin: '0 auto',
      }}
    >
      {/* Header nav */}
      <div style={{ marginBottom: 'var(--space-6)' }}>
        <Link href="/dashboard/documents/minutes" style={{ textDecoration: 'none' }}>
          <Button
            variant="ghost"
            size="sm"
            leftIcon={<ArrowLeftIcon />}
            aria-label="議事録一覧に戻る"
          >
            一覧に戻る
          </Button>
        </Link>
      </div>

      {/* Save error */}
      {saveError && (
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <Alert
            variant="error"
            title="保存エラー"
            message={saveError}
            dismissible
            onDismiss={() => setSaveError(null)}
          />
        </div>
      )}

      {/* Main content card */}
      <Card>
        <CardContent>
          {isEditing ? (
            <MinutesEditor
              document={document}
              onSave={handleSave}
              onCancel={() => {
                setIsEditing(false)
                setSaveError(null)
              }}
              saving={saving}
            />
          ) : (
            <MinutesDisplay
              document={document}
              onEdit={() => setIsEditing(true)}
            />
          )}
        </CardContent>
      </Card>

      {/* Exporter — only shown in display mode and when document is completed */}
      {!isEditing && document.metadata.status === 'completed' && document.metadata.minutes && (
        <div
          style={{
            marginTop: 'var(--space-6)',
            padding: 'var(--space-5)',
            backgroundColor: 'var(--color-surface)',
            border: '1px solid var(--color-border)',
            borderRadius: 'var(--radius-xl)',
          }}
        >
          <MinutesExporter document={document} />
        </div>
      )}
    </div>
  )
}
