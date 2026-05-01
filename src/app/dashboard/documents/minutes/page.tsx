'use client'

import React, { useEffect, useRef, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { Button, Alert, Input, Card, CardContent, Spinner } from '@/components/ui'
import { TranscriptionProgress } from '@/components/documents/TranscriptionProgress'
import { MinutesList } from '@/components/documents/MinutesList'
import { useAudioUpload } from '@/hooks/documents/useAudioUpload'
import { useTranscription } from '@/hooks/documents/useTranscription'
import { useMinutes } from '@/hooks/documents/useMinutes'

type PageView = 'list' | 'upload' | 'processing'

function PlusIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

function ArrowLeftIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="19" y1="12" x2="5" y2="12" />
      <polyline points="12 19 5 12 12 5" />
    </svg>
  )
}

export default function MinutesPage() {
  const router = useRouter()
  const [view, setView] = useState<PageView>('list')
  const [pageError, setPageError] = useState<string | null>(null)

  // Upload form state
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [meetingTitle, setMeetingTitle] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [titleError, setTitleError] = useState<string | null>(null)

  const { uploading, error: uploadError, upload } = useAudioUpload()
  const {
    status,
    progress,
    error: transcriptionError,
    start: startTranscription,
    reset: resetTranscription,
  } = useTranscription()
  const { minutes, loading, error: minutesError, fetchMinutes, deleteMinute } = useMinutes()

  useEffect(() => {
    fetchMinutes()
  }, [fetchMinutes])

  useEffect(() => {
    if (status === 'completed') {
      fetchMinutes()
    }
  }, [status, fetchMinutes])

  const handleFileSelect = useCallback((file: File) => {
    const acceptedTypes = ['.mp3', '.wav', '.m4a', '.mp4', '.webm']
    const ext = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!acceptedTypes.includes(ext)) return
    setSelectedFile(file)
  }, [])

  const handleSubmitUpload = useCallback(async () => {
    if (!meetingTitle.trim()) {
      setTitleError('会議タイトルは必須です')
      return
    }
    if (!selectedFile) return
    setTitleError(null)
    setPageError(null)

    const result = await upload(selectedFile, meetingTitle.trim())
    if (result) {
      setView('processing')
      await startTranscription(result.documentId, result.audioUrl)
    }
  }, [meetingTitle, selectedFile, upload, startTranscription])

  const handleSelect = useCallback(
    (id: string) => {
      router.push(`/dashboard/documents/minutes/${id}`)
    },
    [router]
  )

  const handleDelete = useCallback(
    async (id: string) => {
      try {
        await deleteMinute(id)
      } catch {
        setPageError('議事録の削除に失敗しました')
      }
    },
    [deleteMinute]
  )

  const handleBackToList = useCallback(() => {
    resetTranscription()
    setView('list')
    setPageError(null)
    setSelectedFile(null)
    setMeetingTitle('')
    fetchMinutes()
  }, [resetTranscription, fetchMinutes])

  const handleNewMinutes = useCallback(() => {
    resetTranscription()
    setView('upload')
    setPageError(null)
    setSelectedFile(null)
    setMeetingTitle('')
    setTitleError(null)
  }, [resetTranscription])

  function formatSize(bytes: number) {
    if (bytes < 1024) return `${bytes} B`
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
  }

  const error = pageError ?? minutesError

  return (
    <div
      style={{
        padding: 'var(--space-8)',
        maxWidth: '1200px',
        margin: '0 auto',
      }}
    >
      {/* Page header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 'var(--space-8)',
          gap: 'var(--space-4)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-4)' }}>
          {view !== 'list' && (
            <button
              type="button"
              onClick={handleBackToList}
              aria-label="一覧に戻る"
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '36px',
                height: '36px',
                borderRadius: 'var(--radius-full)',
                border: '1px solid var(--color-border)',
                backgroundColor: 'var(--color-surface)',
                color: 'var(--color-foreground-secondary)',
                cursor: 'pointer',
                transition: 'background-color var(--duration-fast) var(--ease-apple), color var(--duration-fast) var(--ease-apple)',
                flexShrink: 0,
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget
                el.style.backgroundColor = 'var(--color-surface-elevated)'
                el.style.color = 'var(--color-foreground)'
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget
                el.style.backgroundColor = 'var(--color-surface)'
                el.style.color = 'var(--color-foreground-secondary)'
              }}
            >
              <ArrowLeftIcon />
            </button>
          )}
          <div>
            <h2
              style={{
                fontSize: 'var(--text-title-2)',
                fontWeight: 700,
                color: 'var(--color-foreground)',
                letterSpacing: 'var(--tracking-title-2)',
                margin: 0,
              }}
            >
              {view === 'list' ? '議事録' : view === 'upload' ? '新規作成' : '議事録を生成中'}
            </h2>
            <p
              style={{
                fontSize: 'var(--text-callout)',
                color: 'var(--color-foreground-secondary)',
                margin: 'var(--space-2) 0 0',
              }}
            >
              {view === 'list'
                ? '会議の内容を記録して、重要な決定事項を管理します。'
                : view === 'upload'
                  ? '音声ファイルをアップロードして議事録を自動生成します。'
                  : '音声ファイルを処理して議事録を生成しています...'}
            </p>
          </div>
        </div>

        {view === 'list' && (
          <Button
            variant="primary"
            leftIcon={<PlusIcon />}
            onClick={handleNewMinutes}
            aria-label="新しい議事録を作成する"
          >
            新規作成
          </Button>
        )}
      </div>

      {/* Global error */}
      {error && (
        <div style={{ marginBottom: 'var(--space-6)' }}>
          <Alert
            variant="error"
            title="エラー"
            message={error}
            dismissible
            onDismiss={() => setPageError(null)}
          />
        </div>
      )}

      {/* List view */}
      {view === 'list' && (
        <MinutesList
          minutes={minutes}
          loading={loading}
          onSelect={handleSelect}
          onDelete={handleDelete}
        />
      )}

      {/* Upload view */}
      {view === 'upload' && (
        <Card>
          <CardContent>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
              {/* Drop zone */}
              <div
                role="button"
                tabIndex={0}
                aria-label="音声ファイルをドロップするかクリックして選択"
                onClick={() => !uploading && fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
                    fileInputRef.current?.click()
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault()
                  setIsDragging(false)
                  const file = e.dataTransfer.files[0]
                  if (file) handleFileSelect(file)
                }}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                onDragLeave={(e) => { e.preventDefault(); setIsDragging(false) }}
                style={{
                  border: `2px dashed ${isDragging ? 'var(--color-primary)' : 'var(--color-border)'}`,
                  borderRadius: 'var(--radius-xl)',
                  padding: 'var(--space-12) var(--space-8)',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 'var(--space-4)',
                  cursor: uploading ? 'not-allowed' : 'pointer',
                  backgroundColor: isDragging
                    ? 'color-mix(in srgb, var(--color-primary) 6%, var(--color-surface))'
                    : 'color-mix(in srgb, var(--color-foreground) 2%, var(--color-surface))',
                  transition: 'border-color var(--duration-fast) var(--ease-apple), background-color var(--duration-fast) var(--ease-apple)',
                  opacity: uploading ? 0.7 : 1,
                }}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".mp3,.wav,.m4a,.mp4,.webm"
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0]
                    if (f) handleFileSelect(f)
                  }}
                  disabled={uploading}
                  aria-label="音声ファイルを選択"
                />

                {selectedFile ? (
                  <>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '60px',
                        height: '60px',
                        borderRadius: 'var(--radius-xl)',
                        backgroundColor: 'color-mix(in srgb, var(--color-primary) 12%, transparent)',
                        color: 'var(--color-primary)',
                      }}
                    >
                      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M9 18V5l12-2v13" />
                        <circle cx="6" cy="18" r="3" />
                        <circle cx="18" cy="16" r="3" />
                      </svg>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p
                        style={{
                          fontSize: 'var(--text-body)',
                          fontWeight: 600,
                          color: 'var(--color-foreground)',
                          margin: 0,
                          wordBreak: 'break-all',
                        }}
                      >
                        {selectedFile.name}
                      </p>
                      <p
                        style={{
                          fontSize: 'var(--text-footnote)',
                          color: 'var(--color-foreground-secondary)',
                          margin: 'var(--space-1) 0 0',
                        }}
                      >
                        {formatSize(selectedFile.size)}
                      </p>
                    </div>
                    <p
                      style={{
                        fontSize: 'var(--text-footnote)',
                        color: 'var(--color-foreground-tertiary)',
                        margin: 0,
                      }}
                    >
                      クリックしてファイルを変更
                    </p>
                  </>
                ) : (
                  <>
                    <div
                      style={{
                        color: isDragging ? 'var(--color-primary)' : 'var(--color-foreground-tertiary)',
                        transition: 'color var(--duration-fast) var(--ease-apple)',
                      }}
                    >
                      <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="16 16 12 12 8 16" />
                        <line x1="12" y1="12" x2="12" y2="21" />
                        <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
                      </svg>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <p
                        style={{
                          fontSize: 'var(--text-body)',
                          fontWeight: 600,
                          color: 'var(--color-foreground)',
                          margin: 0,
                        }}
                      >
                        {isDragging ? 'ファイルをドロップ' : 'ファイルをドラッグ&ドロップ'}
                      </p>
                      <p
                        style={{
                          fontSize: 'var(--text-footnote)',
                          color: 'var(--color-foreground-secondary)',
                          margin: 'var(--space-2) 0 0',
                        }}
                      >
                        または
                        <span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>
                          クリックして選択
                        </span>
                      </p>
                    </div>
                    <p
                      style={{
                        fontSize: 'var(--text-caption-1)',
                        color: 'var(--color-foreground-tertiary)',
                        margin: 0,
                      }}
                    >
                      MP3 / WAV / M4A / MP4 / WebM
                    </p>
                  </>
                )}
              </div>

              {/* Meeting title input */}
              <Input
                label="会議タイトル"
                placeholder="例: 2024年4月 定例ミーティング"
                value={meetingTitle}
                onChange={(e) => {
                  setMeetingTitle(e.target.value)
                  if (titleError) setTitleError(null)
                }}
                error={titleError ?? undefined}
                disabled={uploading}
                required
              />

              {/* Upload error */}
              {uploadError && (
                <Alert variant="error" title="アップロードエラー" message={uploadError} />
              )}

              {/* Submit / Cancel buttons */}
              <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
                <Button
                  variant="primary"
                  size="lg"
                  disabled={!selectedFile || uploading}
                  onClick={handleSubmitUpload}
                  style={{ flex: 1 }}
                >
                  {uploading ? (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                      <Spinner size="sm" variant="white" />
                      アップロード中...
                    </span>
                  ) : (
                    '文字起こし開始'
                  )}
                </Button>
                {uploading && (
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handleBackToList}
                    aria-label="アップロードをキャンセル"
                  >
                    キャンセル
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Processing view */}
      {view === 'processing' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
          <Card>
            <CardContent>
              <TranscriptionProgress
                status={status}
                progress={progress}
                error={transcriptionError}
              />
            </CardContent>
          </Card>

          {status === 'completed' && (
            <div style={{ display: 'flex', justifyContent: 'center' }}>
              <Button variant="primary" onClick={handleBackToList}>
                議事録一覧を確認する
              </Button>
            </div>
          )}

          {status === 'failed' && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-3)' }}>
              <Button variant="outline" onClick={() => { resetTranscription(); setView('upload') }}>
                再試行
              </Button>
              <Button variant="ghost" onClick={handleBackToList}>
                一覧に戻る
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
