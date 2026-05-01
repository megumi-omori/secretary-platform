'use client'

import React from 'react'
import type { TranscriptionStatus } from '@/types/minutes'

interface Step {
  id: TranscriptionStatus | 'completed'
  label: string
  description: string
  estimate: string
}

const STEPS: Step[] = [
  { id: 'uploading', label: 'ファイルアップロード', description: '音声ファイルを転送中', estimate: '約1〜2分' },
  { id: 'transcribing', label: '音声認識処理', description: '音声をテキストに変換中', estimate: '約2〜5分' },
  { id: 'generating', label: '議事録生成', description: 'AIが議事録を作成中', estimate: '約30秒' },
  { id: 'completed', label: '完了', description: '議事録が完成しました', estimate: '' },
]

const STATUS_TO_STEP_INDEX: Record<TranscriptionStatus, number> = {
  uploading: 0,
  transcribing: 1,
  generating: 2,
  completed: 3,
  failed: -1,
}

interface TranscriptionProgressProps {
  status: TranscriptionStatus | null
  progress: number
  error: string | null
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function AlertCircleIcon() {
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
      <circle cx="12" cy="12" r="10" />
      <line x1="12" y1="8" x2="12" y2="12" />
      <line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  )
}

export function TranscriptionProgress({ status, progress, error }: TranscriptionProgressProps) {
  if (!status) return null

  const currentStepIndex = status === 'failed' ? -1 : STATUS_TO_STEP_INDEX[status]
  const isFailed = status === 'failed'

  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-6)',
      }}
    >
      {/* Steps row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(4, 1fr)',
          gap: 'var(--space-2)',
          position: 'relative',
        }}
      >
        {/* Connector line */}
        <div
          style={{
            position: 'absolute',
            top: '18px',
            left: '12.5%',
            right: '12.5%',
            height: '2px',
            backgroundColor: 'var(--color-border)',
            zIndex: 0,
          }}
        />

        {STEPS.map((step, index) => {
          const isCompleted = currentStepIndex > index
          const isActive = currentStepIndex === index
          const isPending = currentStepIndex < index

          return (
            <div
              key={step.id}
              style={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 'var(--space-2)',
                position: 'relative',
                zIndex: 1,
              }}
            >
              {/* Step circle */}
              <div
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: 'var(--radius-full)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontWeight: 700,
                  fontSize: 'var(--text-footnote)',
                  transition: 'background-color var(--duration-normal) var(--ease-apple), border-color var(--duration-normal) var(--ease-apple)',
                  ...(isCompleted
                    ? {
                        backgroundColor: 'var(--color-success)',
                        color: 'hsl(0, 0%, 100%)',
                        border: '2px solid var(--color-success)',
                      }
                    : isActive
                      ? {
                          backgroundColor: 'var(--color-primary)',
                          color: 'hsl(0, 0%, 100%)',
                          border: '2px solid var(--color-primary)',
                          boxShadow: '0 0 0 4px color-mix(in srgb, var(--color-primary) 20%, transparent)',
                        }
                      : {
                          backgroundColor: 'var(--color-surface)',
                          color: 'var(--color-foreground-tertiary)',
                          border: '2px solid var(--color-border)',
                        }),
                }}
              >
                {isCompleted ? <CheckIcon /> : index + 1}
              </div>

              {/* Step label */}
              <div style={{ textAlign: 'center' }}>
                <p
                  style={{
                    fontSize: 'var(--text-caption-1)',
                    fontWeight: isActive || isCompleted ? 600 : 400,
                    color: isActive
                      ? 'var(--color-primary)'
                      : isCompleted
                        ? 'var(--color-success)'
                        : isPending
                          ? 'var(--color-foreground-tertiary)'
                          : 'var(--color-foreground)',
                    margin: 0,
                    letterSpacing: 'var(--tracking-caption-1)',
                    transition: 'color var(--duration-normal) var(--ease-apple)',
                  }}
                >
                  {step.label}
                </p>
                <p
                  style={{
                    fontSize: 'var(--text-caption-2)',
                    color: 'var(--color-foreground-tertiary)',
                    margin: 'var(--space-1) 0 0',
                  }}
                >
                  {step.description}
                </p>
              </div>
            </div>
          )
        })}
      </div>

      {/* Progress bar */}
      {!isFailed && (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 'var(--space-2)',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <p
              style={{
                fontSize: 'var(--text-footnote)',
                color: 'var(--color-foreground-secondary)',
                margin: 0,
              }}
            >
              {status === 'completed'
                ? '処理が完了しました'
                : STEPS[currentStepIndex]?.description ?? '処理中...'}{status !== 'completed' && STEPS[currentStepIndex]?.estimate
                ? <span style={{ color: 'var(--color-foreground-tertiary)', marginLeft: 'var(--space-2)' }}>（{STEPS[currentStepIndex].estimate}）</span>
                : null}
            </p>
            <p
              style={{
                fontSize: 'var(--text-footnote)',
                fontWeight: 600,
                color: 'var(--color-foreground)',
                margin: 0,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              {Math.round(progress)}%
            </p>
          </div>

          <div
            role="progressbar"
            aria-valuenow={progress}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="処理進捗"
            style={{
              height: '8px',
              backgroundColor: 'var(--color-border)',
              borderRadius: 'var(--radius-full)',
              overflow: 'hidden',
            }}
          >
            <div
              style={{
                height: '100%',
                width: `${Math.min(100, Math.max(0, progress))}%`,
                backgroundColor:
                  status === 'completed' ? 'var(--color-success)' : 'var(--color-primary)',
                borderRadius: 'var(--radius-full)',
                transition: 'width var(--duration-normal) var(--ease-apple), background-color var(--duration-normal) var(--ease-apple)',
              }}
            />
          </div>
        </div>
      )}

      {/* Failed state */}
      {isFailed && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 'var(--space-3)',
            padding: 'var(--space-4)',
            backgroundColor: 'color-mix(in srgb, var(--color-destructive) 8%, var(--color-surface))',
            borderRadius: 'var(--radius-lg)',
            border: '1px solid color-mix(in srgb, var(--color-destructive) 25%, transparent)',
          }}
        >
          <span style={{ color: 'var(--color-destructive)', flexShrink: 0 }}>
            <AlertCircleIcon />
          </span>
          <p
            style={{
              fontSize: 'var(--text-footnote)',
              color: 'var(--color-destructive)',
              margin: 0,
              fontWeight: 500,
            }}
          >
            {error ?? '処理中にエラーが発生しました。もう一度お試しください。'}
          </p>
        </div>
      )}
    </div>
  )
}
