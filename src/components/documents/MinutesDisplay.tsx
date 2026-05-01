'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui'
import type { MinutesDocument } from '@/types/minutes'

interface MinutesDisplayProps {
  document: MinutesDocument
  onEdit: () => void
}

function formatDate(dateStr: string): string {
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('ja-JP', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch {
    return dateStr
  }
}

function ListIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="8" y1="6" x2="21" y2="6" />
      <line x1="8" y1="12" x2="21" y2="12" />
      <line x1="8" y1="18" x2="21" y2="18" />
      <line x1="3" y1="6" x2="3.01" y2="6" />
      <line x1="3" y1="12" x2="3.01" y2="12" />
      <line x1="3" y1="18" x2="3.01" y2="18" />
    </svg>
  )
}

function CheckSquareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="9 11 12 14 22 4" />
      <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
    </svg>
  )
}

function ArrowRightCircleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 16 16 12 12 8" />
      <line x1="8" y1="12" x2="16" y2="12" />
    </svg>
  )
}

function EditIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>
  )
}

function CalendarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  )
}

function MicIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
      <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
      <line x1="12" y1="19" x2="12" y2="23" />
      <line x1="8" y1="23" x2="16" y2="23" />
    </svg>
  )
}

function ChevronIcon({ expanded }: { expanded: boolean }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ transform: expanded ? 'rotate(180deg)' : 'rotate(0deg)', transition: 'transform 0.2s' }}
    >
      <polyline points="6 9 12 15 18 9" />
    </svg>
  )
}

interface SectionProps {
  title: string
  icon: React.ReactNode
  accentColor: string
  children: React.ReactNode
}

function Section({ title, icon, accentColor, children }: SectionProps) {
  return (
    <div style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', padding: 'var(--space-4) var(--space-5)', borderBottom: '1px solid var(--color-separator)', backgroundColor: `color-mix(in srgb, ${accentColor} 5%, var(--color-surface))` }}>
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: 'var(--radius-md)', backgroundColor: `color-mix(in srgb, ${accentColor} 15%, transparent)`, color: accentColor, flexShrink: 0 }}>
          {icon}
        </span>
        <h3 style={{ fontSize: 'var(--text-subheadline)', fontWeight: 700, color: 'var(--color-foreground)', margin: 0, letterSpacing: 'var(--tracking-subheadline)' }}>
          {title}
        </h3>
      </div>
      <div style={{ padding: 'var(--space-5)' }}>{children}</div>
    </div>
  )
}

function TranscriptionSection({ text }: { text: string }) {
  const [expanded, setExpanded] = useState(false)

  const PARTICLES = /[でがをにとはもへからまでより]$/
  const CONNECTIVE = /^(しかし|ただし|一方で|一方、|そこで|次に|また、|また。|つまり|今回|なお|ところで|続いて|最後に|まず)/
  const MIN = 15
  const MAX = 80

  // MAX付近で単語境界を探す
  const findBreakPos = (s: string): number => {
    for (let i = MAX; i >= Math.max(MAX - 25, 1); i--) {
      const prev = s[i - 1]; const curr = s[i]
      if (!prev || !curr) continue
      if (/[ァ-ヶー]/.test(prev) && /[ァ-ヶー]/.test(curr)) continue  // カタカナ途中NG
      if (/[一-龠々]/.test(prev) && /[一-龠々]/.test(curr)) continue  // 漢字途中NG
      if (/[a-zA-Z0-9]/.test(prev) && /[a-zA-Z0-9]/.test(curr)) continue  // 英数字途中NG
      if (prev === '、') return i
      if (/[ぁ-ん]/.test(prev) && !/[ぁ-ん]/.test(curr)) return i
    }
    return MAX
  }

  const splitLong = (line: string): string[] => {
    if (line.length <= MAX) return [line]
    const byToten = line.split(/(?<=、)/)
    const merged: string[] = []
    let cur = ''
    for (const part of byToten) {
      if (cur.length + part.length > MAX && cur) { merged.push(cur); cur = part }
      else cur += part
    }
    if (cur) merged.push(cur)
    return merged.flatMap((seg) => {
      const out: string[] = []
      let s = seg
      while (s.length > MAX) { const pos = findBreakPos(s); out.push(s.slice(0, pos)); s = s.slice(pos) }
      if (s) out.push(s)
      return out
    })
  }

  // 助詞行末を次行と結合
  const fixParticleEnding = (arr: string[]): string[] => {
    const out: string[] = []
    for (let i = 0; i < arr.length; i++) {
      const line = arr[i]
      if (PARTICLES.test(line) && i + 1 < arr.length && !CONNECTIVE.test(arr[i + 1])) {
        out.push(line + arr[i + 1])
        i++
      } else {
        out.push(line)
      }
    }
    return out
  }

  // 短すぎる行を前後と結合
  const mergeShort = (arr: string[]): string[] => {
    const out: string[] = []
    for (let i = 0; i < arr.length; i++) {
      const line = arr[i]
      if (line.length < MIN && out.length > 0 && !CONNECTIVE.test(line)) {
        out[out.length - 1] = out[out.length - 1] + line
      } else {
        out.push(line)
      }
    }
    return out
  }

  const rawLines = text
    .replace(/(?=しかし|ただし|一方で|そこで|次に|また、|つまり|なお|ところで|続いて|最後に|まず)/g, '\n')
    .replace(/([。！？])/g, '$1\n')
    .replace(/\n{2,}/g, '\n')
    .trim()
    .split('\n')
    .filter((l) => l.trim().length > 1)
    .flatMap(splitLong)

  const lines = mergeShort(fixParticleEnding(rawLines))

  return (
    <div style={{ backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-xl)', overflow: 'hidden' }}>
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        style={{
          width: '100%',
          display: 'flex',
          alignItems: 'center',
          gap: 'var(--space-3)',
          padding: 'var(--space-4) var(--space-5)',
          backgroundColor: 'color-mix(in srgb, var(--color-foreground-tertiary) 5%, var(--color-surface))',
          border: 'none',
          borderBottom: expanded ? '1px solid var(--color-separator)' : 'none',
          cursor: 'pointer',
          textAlign: 'left',
        }}
      >
        <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '28px', height: '28px', borderRadius: 'var(--radius-md)', backgroundColor: 'color-mix(in srgb, var(--color-foreground-tertiary) 15%, transparent)', color: 'var(--color-foreground-tertiary)', flexShrink: 0 }}>
          <MicIcon />
        </span>
        <h3 style={{ fontSize: 'var(--text-subheadline)', fontWeight: 700, color: 'var(--color-foreground)', margin: 0, letterSpacing: 'var(--tracking-subheadline)', flex: 1 }}>
          元の文字起こし内容
        </h3>
        <span style={{ color: 'var(--color-foreground-tertiary)' }}>
          <ChevronIcon expanded={expanded} />
        </span>
      </button>
      {expanded && (
        <div style={{ padding: 'var(--space-5)', maxHeight: '320px', overflowY: 'auto' }}>
          {lines.map((line, index) => (
            <p key={index} style={{ color: 'var(--color-foreground-secondary)', wordBreak: 'break-word', lineHeight: '1.9', marginBottom: '0.6rem', fontSize: 'var(--text-body)' }}>
              {line}
            </p>
          ))}
        </div>
      )}
    </div>
  )
}

export function MinutesDisplay({ document, onEdit }: MinutesDisplayProps) {
  const { title, metadata, created_at } = document
  const minutes = metadata.minutes

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2 style={{ fontSize: 'var(--text-title-2)', fontWeight: 700, color: 'var(--color-foreground)', margin: 0, letterSpacing: 'var(--tracking-title-2)', wordBreak: 'break-word' }}>
            {title}
          </h2>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginTop: 'var(--space-2)', color: 'var(--color-foreground-tertiary)' }}>
            <CalendarIcon />
            <span style={{ fontSize: 'var(--text-footnote)' }}>
              {formatDate(metadata.meetingDate ?? created_at)}
            </span>
          </div>
        </div>
        <Button variant="outline" size="sm" leftIcon={<EditIcon />} onClick={onEdit} aria-label="議事録を編集">
          編集
        </Button>
      </div>

      {/* Content sections */}
      {minutes ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Discussed topics */}
          <Section title="議論された内容" icon={<ListIcon />} accentColor="var(--color-primary)">
            {minutes.discussedTopics.length > 0 ? (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {minutes.discussedTopics.map((topic, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', borderRadius: 'var(--radius-full)', backgroundColor: 'color-mix(in srgb, var(--color-primary) 15%, transparent)', color: 'var(--color-primary)', fontSize: 'var(--text-caption-2)', fontWeight: 700, flexShrink: 0, marginTop: '2px' }}>
                      {i + 1}
                    </span>
                    <span style={{ fontSize: 'var(--text-body)', color: 'var(--color-foreground)', lineHeight: 'var(--leading-body)' }}>
                      {topic}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ fontSize: 'var(--text-body)', color: 'var(--color-foreground-tertiary)', margin: 0 }}>記録なし</p>
            )}
          </Section>

          {/* Decisions */}
          <Section title="決定事項" icon={<CheckSquareIcon />} accentColor="var(--color-success)">
            {minutes.decisions.length > 0 ? (
              <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                {minutes.decisions.map((decision, i) => (
                  <li key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 'var(--space-3)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '20px', height: '20px', borderRadius: 'var(--radius-full)', backgroundColor: 'color-mix(in srgb, var(--color-success) 15%, transparent)', color: 'var(--color-success)', flexShrink: 0, marginTop: '2px' }}>
                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </span>
                    <span style={{ fontSize: 'var(--text-body)', color: 'var(--color-foreground)', lineHeight: 'var(--leading-body)' }}>
                      {decision}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p style={{ fontSize: 'var(--text-body)', color: 'var(--color-foreground-tertiary)', margin: 0 }}>記録なし</p>
            )}
          </Section>

          {/* Next actions */}
          <Section title="ネクストアクション" icon={<ArrowRightCircleIcon />} accentColor="var(--color-warning)">
            {minutes.nextActions.length > 0 ? (
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 'var(--text-body)' }}>
                  <thead>
                    <tr>
                      {['タスク', '担当者', '期限'].map((h) => (
                        <th key={h} style={{ textAlign: 'left', padding: 'var(--space-2) var(--space-3)', fontSize: 'var(--text-footnote)', fontWeight: 600, color: 'var(--color-foreground-secondary)', letterSpacing: 'var(--tracking-footnote)', borderBottom: '1px solid var(--color-separator)', whiteSpace: 'nowrap' }}>
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {minutes.nextActions.map((action, i) => (
                      <tr key={i} style={{ borderBottom: i < minutes.nextActions.length - 1 ? '1px solid var(--color-separator)' : 'none' }}>
                        <td style={{ padding: 'var(--space-3)', color: 'var(--color-foreground)', lineHeight: 'var(--leading-body)' }}>{action.task}</td>
                        <td style={{ padding: 'var(--space-3)', color: action.assignee ? 'var(--color-foreground)' : 'var(--color-foreground-tertiary)', whiteSpace: 'nowrap' }}>{action.assignee ?? '—'}</td>
                        <td style={{ padding: 'var(--space-3)', color: action.dueDate ? 'var(--color-foreground)' : 'var(--color-foreground-tertiary)', whiteSpace: 'nowrap' }}>{action.dueDate ?? '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ fontSize: 'var(--text-body)', color: 'var(--color-foreground-tertiary)', margin: 0 }}>記録なし</p>
            )}
          </Section>

          {/* Transcription */}
          {metadata.transcription && (
            <TranscriptionSection text={metadata.transcription} />
          )}
        </div>
      ) : (
        <div style={{ padding: 'var(--space-8)', textAlign: 'center', color: 'var(--color-foreground-tertiary)', fontSize: 'var(--text-body)', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-xl)' }}>
          議事録の内容がまだ生成されていません
        </div>
      )}
    </div>
  )
}
