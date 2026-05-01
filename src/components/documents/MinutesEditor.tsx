'use client'

import React, { useState } from 'react'
import { Button, Input } from '@/components/ui'
import type { MinutesDocument, MinutesContent, ActionItem } from '@/types/minutes'

interface MinutesEditorProps {
  document: MinutesDocument
  onSave: (updates: { title?: string; minutes?: MinutesContent }) => Promise<void>
  onCancel: () => void
  saving: boolean
}

function PlusIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <line x1="12" y1="5" x2="12" y2="19" />
      <line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  )
}

function TrashIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
    </svg>
  )
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ fontSize: 'var(--text-subheadline)', fontWeight: 700, color: 'var(--color-foreground)', margin: '0 0 var(--space-3) 0', letterSpacing: 'var(--tracking-subheadline)' }}>
      {children}
    </p>
  )
}

const deleteButtonStyle: React.CSSProperties = {
  display: 'flex', alignItems: 'center', justifyContent: 'center',
  width: '28px', height: '28px', borderRadius: 'var(--radius-md)',
  border: 'none', backgroundColor: 'transparent',
  color: 'var(--color-foreground-tertiary)', cursor: 'pointer', flexShrink: 0,
}

const inlineInputStyle: React.CSSProperties = {
  fontSize: 'var(--text-body)', color: 'var(--color-foreground)',
  backgroundColor: 'transparent', border: 'none', outline: 'none',
  padding: 0, fontFamily: 'inherit', width: '100%',
}

const newInputStyle: React.CSSProperties = {
  fontSize: 'var(--text-body)', color: 'var(--color-foreground)',
  backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)',
  borderRadius: 'var(--radius-md)', padding: 'var(--space-2) var(--space-3)',
  outline: 'none', fontFamily: 'inherit',
}

export function MinutesEditor({ document, onSave, onCancel, saving }: MinutesEditorProps) {
  const existingMinutes = document.metadata.minutes

  const [title, setTitle] = useState(document.title)
  const [discussedTopics, setDiscussedTopics] = useState<string[]>(
    existingMinutes?.discussedTopics ?? []
  )
  const [decisions, setDecisions] = useState<string[]>(
    existingMinutes?.decisions ?? []
  )
  const [nextActions, setNextActions] = useState<ActionItem[]>(
    existingMinutes?.nextActions ?? []
  )

  const [newTopic, setNewTopic] = useState('')
  const [newDecision, setNewDecision] = useState('')
  const [newActionTask, setNewActionTask] = useState('')
  const [newActionAssignee, setNewActionAssignee] = useState('')
  const [newActionDueDate, setNewActionDueDate] = useState('')

  const addTopic = () => {
    if (!newTopic.trim()) return
    setDiscussedTopics((prev) => [...prev, newTopic.trim()])
    setNewTopic('')
  }

  const removeTopic = (i: number) => setDiscussedTopics((prev) => prev.filter((_, idx) => idx !== i))

  const updateTopic = (i: number, value: string) =>
    setDiscussedTopics((prev) => prev.map((t, idx) => (idx === i ? value : t)))

  const addDecision = () => {
    if (!newDecision.trim()) return
    setDecisions((prev) => [...prev, newDecision.trim()])
    setNewDecision('')
  }

  const removeDecision = (i: number) => setDecisions((prev) => prev.filter((_, idx) => idx !== i))

  const updateDecision = (i: number, value: string) =>
    setDecisions((prev) => prev.map((d, idx) => (idx === i ? value : d)))

  const handleAddAction = () => {
    if (!newActionTask.trim()) return
    setNextActions((prev) => [
      ...prev,
      { task: newActionTask.trim(), assignee: newActionAssignee.trim() || undefined, dueDate: newActionDueDate || undefined },
    ])
    setNewActionTask('')
    setNewActionAssignee('')
    setNewActionDueDate('')
  }

  const handleRemoveAction = (index: number) =>
    setNextActions((prev) => prev.filter((_, i) => i !== index))

  const handleUpdateAction = (index: number, field: keyof ActionItem, value: string) =>
    setNextActions((prev) =>
      prev.map((action, i) => (i === index ? { ...action, [field]: value || undefined } : action))
    )

  const handleSave = async () => {
    const minutes: MinutesContent = {
      discussedTopics: discussedTopics.filter(Boolean),
      decisions: decisions.filter(Boolean),
      nextActions,
    }
    await onSave({ title: title.trim() || undefined, minutes })
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      {/* Title */}
      <Input
        label="会議タイトル"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="会議タイトルを入力"
        disabled={saving}
      />

      {/* Discussed topics */}
      <div>
        <SectionLabel>議論された内容</SectionLabel>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
          {discussedTopics.map((topic, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-3)', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' }}>
              <span style={{ fontSize: 'var(--text-caption-2)', fontWeight: 700, color: 'var(--color-primary)', width: '18px', flexShrink: 0, textAlign: 'center' }}>{i + 1}</span>
              <input
                type="text"
                value={topic}
                onChange={(e) => updateTopic(i, e.target.value)}
                disabled={saving}
                style={{ ...inlineInputStyle }}
              />
              <button type="button" onClick={() => removeTopic(i)} disabled={saving} aria-label={`トピック${i + 1}を削除`}
                style={deleteButtonStyle}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'color-mix(in srgb, var(--color-destructive) 12%, transparent)'; e.currentTarget.style.color = 'var(--color-destructive)' }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--color-foreground-tertiary)' }}
              >
                <TrashIcon />
              </button>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <input
            type="text"
            value={newTopic}
            onChange={(e) => setNewTopic(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') addTopic() }}
            placeholder="トピックを追加"
            disabled={saving}
            style={{ ...newInputStyle, flex: 1 }}
          />
          <Button variant="outline" size="sm" leftIcon={<PlusIcon />} onClick={addTopic} disabled={!newTopic.trim() || saving}>
            追加
          </Button>
        </div>
      </div>

      {/* Decisions */}
      <div>
        <SectionLabel>決定事項</SectionLabel>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
          {decisions.map((decision, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-3)', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', width: '18px', height: '18px', borderRadius: 'var(--radius-full)', backgroundColor: 'color-mix(in srgb, var(--color-success) 15%, transparent)', color: 'var(--color-success)', flexShrink: 0 }}>
                <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              <input
                type="text"
                value={decision}
                onChange={(e) => updateDecision(i, e.target.value)}
                disabled={saving}
                style={{ ...inlineInputStyle }}
              />
              <button type="button" onClick={() => removeDecision(i)} disabled={saving} aria-label={`決定事項${i + 1}を削除`}
                style={deleteButtonStyle}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'color-mix(in srgb, var(--color-destructive) 12%, transparent)'; e.currentTarget.style.color = 'var(--color-destructive)' }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--color-foreground-tertiary)' }}
              >
                <TrashIcon />
              </button>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
          <input
            type="text"
            value={newDecision}
            onChange={(e) => setNewDecision(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') addDecision() }}
            placeholder="決定事項を追加"
            disabled={saving}
            style={{ ...newInputStyle, flex: 1 }}
          />
          <Button variant="outline" size="sm" leftIcon={<PlusIcon />} onClick={addDecision} disabled={!newDecision.trim() || saving}>
            追加
          </Button>
        </div>
      </div>

      {/* Next actions */}
      <div>
        <SectionLabel>ネクストアクション</SectionLabel>

        {nextActions.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', marginBottom: 'var(--space-4)' }}>
            {nextActions.map((action, index) => (
              <div key={index} style={{ display: 'grid', gridTemplateColumns: '1fr auto auto auto', gap: 'var(--space-2)', alignItems: 'center', padding: 'var(--space-3)', backgroundColor: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius-lg)' }}>
                <input
                  type="text"
                  value={action.task}
                  onChange={(e) => handleUpdateAction(index, 'task', e.target.value)}
                  placeholder="タスク"
                  disabled={saving}
                  style={inlineInputStyle}
                />
                <input
                  type="text"
                  value={action.assignee ?? ''}
                  onChange={(e) => handleUpdateAction(index, 'assignee', e.target.value)}
                  placeholder="担当者"
                  disabled={saving}
                  style={{ width: '100px', fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)', backgroundColor: 'transparent', border: 'none', borderLeft: '1px solid var(--color-separator)', outline: 'none', padding: '0 0 0 var(--space-2)', fontFamily: 'inherit' }}
                />
                <input
                  type="date"
                  value={action.dueDate ?? ''}
                  onChange={(e) => handleUpdateAction(index, 'dueDate', e.target.value)}
                  disabled={saving}
                  style={{ width: '130px', fontSize: 'var(--text-footnote)', color: 'var(--color-foreground-secondary)', backgroundColor: 'transparent', border: 'none', borderLeft: '1px solid var(--color-separator)', outline: 'none', padding: '0 0 0 var(--space-2)', fontFamily: 'inherit' }}
                />
                <button type="button" onClick={() => handleRemoveAction(index)} disabled={saving} aria-label={`アクション「${action.task}」を削除`}
                  style={deleteButtonStyle}
                  onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'color-mix(in srgb, var(--color-destructive) 12%, transparent)'; e.currentTarget.style.color = 'var(--color-destructive)' }}
                  onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; e.currentTarget.style.color = 'var(--color-foreground-tertiary)' }}
                >
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add new action */}
        <div style={{ padding: 'var(--space-4)', backgroundColor: 'color-mix(in srgb, var(--color-primary) 4%, var(--color-surface))', border: '1px dashed var(--color-border)', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
          <p style={{ fontSize: 'var(--text-footnote)', fontWeight: 600, color: 'var(--color-foreground-secondary)', margin: 0 }}>
            新しいアクションを追加
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
            <input
              type="text"
              value={newActionTask}
              onChange={(e) => setNewActionTask(e.target.value)}
              placeholder="タスク（必須）"
              disabled={saving}
              onKeyDown={(e) => { if (e.key === 'Enter') handleAddAction() }}
              style={{ ...newInputStyle, width: '100%', boxSizing: 'border-box' }}
            />
            <div style={{ display: 'flex', gap: 'var(--space-2)' }}>
              <input
                type="text"
                value={newActionAssignee}
                onChange={(e) => setNewActionAssignee(e.target.value)}
                placeholder="担当者（任意）"
                disabled={saving}
                style={{ ...newInputStyle, flex: 1 }}
              />
              <input
                type="date"
                value={newActionDueDate}
                onChange={(e) => setNewActionDueDate(e.target.value)}
                disabled={saving}
                style={{ ...newInputStyle, flex: 1 }}
              />
              <Button variant="outline" size="sm" leftIcon={<PlusIcon />} onClick={handleAddAction} disabled={!newActionTask.trim() || saving} aria-label="アクションを追加">
                追加
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Save/Cancel */}
      <div style={{ display: 'flex', gap: 'var(--space-3)', justifyContent: 'flex-end', paddingTop: 'var(--space-2)', borderTop: '1px solid var(--color-separator)' }}>
        <Button variant="ghost" onClick={onCancel} disabled={saving} aria-label="編集をキャンセル">
          キャンセル
        </Button>
        <Button variant="primary" loading={saving} onClick={handleSave} aria-label="変更を保存">
          保存
        </Button>
      </div>
    </div>
  )
}
