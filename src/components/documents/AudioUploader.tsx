'use client'

import React, { useRef, useState, useCallback } from 'react'
import { Button, Input, Alert, Spinner } from '@/components/ui'

interface AudioUploaderProps {
  onUploadComplete: (documentId: string, audioUrl: string) => void
  uploading: boolean
  error: string | null
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

function UploadCloudIcon() {
  return (
    <svg
      width="40"
      height="40"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="16 16 12 12 8 16" />
      <line x1="12" y1="12" x2="12" y2="21" />
      <path d="M20.39 18.39A5 5 0 0 0 18 9h-1.26A8 8 0 1 0 3 16.3" />
    </svg>
  )
}

function FileAudioIcon() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 18V5l12-2v13" />
      <circle cx="6" cy="18" r="3" />
      <circle cx="18" cy="16" r="3" />
    </svg>
  )
}

export function AudioUploader({ onUploadComplete, uploading, error }: AudioUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [meetingTitle, setMeetingTitle] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [titleError, setTitleError] = useState<string | null>(null)

  const handleFileSelect = useCallback((file: File) => {
    const acceptedTypes = ['.mp3', '.wav', '.m4a', '.mp4', '.webm']
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase()
    if (!acceptedTypes.includes(fileExtension)) {
      return
    }
    setSelectedFile(file)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFileSelect(file)
    },
    [handleFileSelect]
  )

  const handleDragOver = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    setIsDragging(false)
  }, [])

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (file) handleFileSelect(file)
    },
    [handleFileSelect]
  )

  const handleSubmit = useCallback(() => {
    if (!meetingTitle.trim()) {
      setTitleError('会議タイトルは必須です')
      return
    }
    if (!selectedFile) return
    setTitleError(null)
    onUploadComplete(selectedFile.name, meetingTitle)
    // Note: the actual upload is done in the page via useAudioUpload
    // This triggers the parent which calls upload(file, title) and then onUploadComplete
  }, [meetingTitle, selectedFile, onUploadComplete])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Drop zone */}
      <div
        role="button"
        tabIndex={0}
        aria-label="音声ファイルをドロップするかクリックして選択してください"
        onClick={() => !uploading && fileInputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
            fileInputRef.current?.click()
          }
        }}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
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
            : 'var(--color-surface)',
          transition: 'border-color var(--duration-fast) var(--ease-apple), background-color var(--duration-fast) var(--ease-apple)',
          opacity: uploading ? 0.7 : 1,
        }}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept=".mp3,.wav,.m4a,.mp4,.webm"
          style={{ display: 'none' }}
          onChange={handleInputChange}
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
              <FileAudioIcon />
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
                {formatFileSize(selectedFile.size)}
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
              <UploadCloudIcon />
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
                または<span style={{ color: 'var(--color-primary)', fontWeight: 600 }}>クリックして選択</span>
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

      {/* Error display */}
      {error && (
        <Alert
          variant="error"
          title="アップロードエラー"
          message={error}
        />
      )}

      {/* Submit button */}
      <Button
        variant="primary"
        size="lg"
        disabled={!selectedFile || uploading}
        onClick={handleSubmit}
        style={{ width: '100%' }}
        aria-label="文字起こしを開始する"
      >
        {uploading ? (
          <>
            <Spinner size="sm" variant="white" />
            <span style={{ marginLeft: 'var(--space-2)' }}>アップロード中...</span>
          </>
        ) : (
          '文字起こし開始'
        )}
      </Button>
    </div>
  )
}
