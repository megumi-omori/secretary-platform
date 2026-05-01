'use client'

import React, { useState } from 'react'
import { Button } from '@/components/ui'
import type { MinutesDocument } from '@/types/minutes'

interface MinutesExporterProps {
  document: MinutesDocument
}

function sanitizeFilename(name: string): string {
  return name.replace(/[^\w\s\-_.ぁ-んァ-ン一-龥]/g, '').trim().replace(/\s+/g, '_')
}

function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const a = window.document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const a = window.document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

// ── Markdown ──────────────────────────────────────────────
function generateMarkdown(doc: MinutesDocument): string {
  const minutes = doc.metadata.minutes
  const date = doc.metadata.meetingDate ?? doc.created_at
  let md = `# ${doc.title}\n\n作成日時: ${date}\n\n`
  if (!minutes) return md + '議事録の内容がありません。\n'

  md += `## 議論された内容\n\n`
  md += minutes.discussedTopics.length > 0 ? minutes.discussedTopics.map((t) => `- ${t}`).join('\n') + '\n' : '記録なし\n'
  md += `\n## 決定事項\n\n`
  md += minutes.decisions.length > 0 ? minutes.decisions.map((d) => `- ${d}`).join('\n') + '\n' : '記録なし\n'
  md += `\n## ネクストアクション\n\n`
  if (minutes.nextActions.length > 0) {
    md += `| タスク | 担当者 | 期限 |\n|--------|--------|------|\n`
    minutes.nextActions.forEach((a) => { md += `| ${a.task} | ${a.assignee ?? '—'} | ${a.dueDate ?? '—'} |\n` })
  } else { md += '記録なし\n' }
  if (doc.metadata.transcription) {
    md += `\n## 元の文字起こし内容\n\n${doc.metadata.transcription}\n`
  }
  return md
}

// ── Text ──────────────────────────────────────────────────
function generateText(doc: MinutesDocument): string {
  const minutes = doc.metadata.minutes
  const date = doc.metadata.meetingDate ?? doc.created_at
  let text = `${doc.title}\n${'='.repeat(doc.title.length)}\n\n作成日時: ${date}\n\n`
  if (!minutes) return text + '議事録の内容がありません。\n'

  text += `【議論された内容】\n`
  text += minutes.discussedTopics.length > 0 ? minutes.discussedTopics.map((t, i) => `  ${i + 1}. ${t}`).join('\n') + '\n' : '  記録なし\n'
  text += `\n【決定事項】\n`
  text += minutes.decisions.length > 0 ? minutes.decisions.map((d, i) => `  ${i + 1}. ${d}`).join('\n') + '\n' : '  記録なし\n'
  text += `\n【ネクストアクション】\n`
  if (minutes.nextActions.length > 0) {
    minutes.nextActions.forEach((a, i) => {
      text += `  ${i + 1}. ${a.task}`
      if (a.assignee) text += ` (担当: ${a.assignee})`
      if (a.dueDate) text += ` [期限: ${a.dueDate}]`
      text += '\n'
    })
  } else { text += '  記録なし\n' }
  if (doc.metadata.transcription) {
    text += `\n【元の文字起こし内容】\n${doc.metadata.transcription}\n`
  }
  return text
}

// ── JSON ──────────────────────────────────────────────────
function generateJson(doc: MinutesDocument): string {
  return JSON.stringify(doc.metadata.minutes ?? null, null, 2)
}

// ── PDF（ブラウザプリント） ────────────────────────────────
function exportPdf(doc: MinutesDocument) {
  const minutes = doc.metadata.minutes
  const date = doc.metadata.meetingDate ?? doc.created_at

  const topics = minutes?.discussedTopics.length
    ? minutes.discussedTopics.map((t, i) => `<li>${i + 1}. ${t}</li>`).join('')
    : '<li>記録なし</li>'
  const decisions = minutes?.decisions.length
    ? minutes.decisions.map((d, i) => `<li>${i + 1}. ${d}</li>`).join('')
    : '<li>記録なし</li>'
  const actions = minutes?.nextActions.length
    ? `<table><thead><tr><th>タスク</th><th>担当者</th><th>期限</th></tr></thead><tbody>
        ${minutes.nextActions.map((a) => `<tr><td>${a.task}</td><td>${a.assignee ?? '—'}</td><td>${a.dueDate ?? '—'}</td></tr>`).join('')}
      </tbody></table>`
    : '<p>記録なし</p>'
  const transcription = doc.metadata.transcription
    ? `<h2>元の文字起こし内容</h2><p style="white-space:pre-wrap;font-size:11px;line-height:1.8">${doc.metadata.transcription}</p>`
    : ''

  const html = `<!DOCTYPE html><html lang="ja"><head><meta charset="UTF-8">
    <title>${doc.title}</title>
    <style>
      body{font-family:'Hiragino Sans','Yu Gothic',sans-serif;font-size:13px;line-height:1.8;padding:40px;color:#111}
      h1{font-size:20px;border-bottom:2px solid #333;padding-bottom:8px}
      h2{font-size:15px;margin-top:24px;border-left:4px solid #0A84FF;padding-left:8px}
      ul{padding-left:1.5em}li{margin:4px 0}
      table{width:100%;border-collapse:collapse;font-size:12px}
      th,td{border:1px solid #ccc;padding:6px 10px;text-align:left}
      th{background:#f0f0f0}
      .date{color:#666;font-size:12px;margin-top:4px}
    </style>
  </head><body>
    <h1>${doc.title}</h1>
    <p class="date">作成日時: ${date}</p>
    <h2>議論された内容</h2><ul>${topics}</ul>
    <h2>決定事項</h2><ul>${decisions}</ul>
    <h2>ネクストアクション</h2>${actions}
    ${transcription}
  </body></html>`

  const win = window.open('', '_blank')
  if (!win) return
  win.document.write(html)
  win.document.close()
  win.focus()
  setTimeout(() => { win.print() }, 500)
}

// ── Word (.docx) ──────────────────────────────────────────
async function exportDocx(doc: MinutesDocument) {
  const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, HeadingLevel, WidthType, BorderStyle } = await import('docx')

  const minutes = doc.metadata.minutes
  const date = doc.metadata.meetingDate ?? doc.created_at

  const sectionHeading = (text: string) =>
    new Paragraph({ text, heading: HeadingLevel.HEADING_2, spacing: { before: 300, after: 100 } })

  const bullet = (text: string) =>
    new Paragraph({ text, bullet: { level: 0 }, spacing: { after: 60 } })

  const noData = () =>
    new Paragraph({ children: [new TextRun({ text: '記録なし', color: '999999' })], spacing: { after: 60 } })

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const children: any[] = [
    new Paragraph({
      children: [new TextRun({ text: doc.title, bold: true, size: 36 })],
      spacing: { after: 120 },
    }),
    new Paragraph({
      children: [new TextRun({ text: `作成日時: ${date}`, color: '666666', size: 22 })],
      spacing: { after: 300 },
    }),

    sectionHeading('議論された内容'),
    ...(minutes?.discussedTopics.length
      ? minutes.discussedTopics.map(bullet)
      : [noData()]),

    sectionHeading('決定事項'),
    ...(minutes?.decisions.length
      ? minutes.decisions.map(bullet)
      : [noData()]),

    sectionHeading('ネクストアクション'),
  ]

  if (minutes?.nextActions.length) {
    const noBorder = { style: BorderStyle.SINGLE, size: 1, color: 'CCCCCC' }
    const borderDef = { top: noBorder, bottom: noBorder, left: noBorder, right: noBorder }
    const headerCell = (text: string) =>
      new TableCell({
        children: [new Paragraph({ children: [new TextRun({ text, bold: true })] })],
        borders: borderDef,
        shading: { fill: 'F0F0F0' },
      })
    const dataCell = (text: string) =>
      new TableCell({ children: [new Paragraph(text)], borders: borderDef })

    const table = new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      rows: [
        new TableRow({ children: [headerCell('タスク'), headerCell('担当者'), headerCell('期限')] }),
        ...minutes.nextActions.map(
          (a) => new TableRow({ children: [dataCell(a.task), dataCell(a.assignee ?? '—'), dataCell(a.dueDate ?? '—')] })
        ),
      ],
    })
    children.push(table)
  } else {
    children.push(noData())
  }

  if (doc.metadata.transcription) {
    children.push(
      sectionHeading('元の文字起こし内容'),
      new Paragraph({
        children: [new TextRun({ text: doc.metadata.transcription, size: 20 })],
        spacing: { after: 60 },
      })
    )
  }

  const docFile = new Document({ sections: [{ children }] })
  const blob = await Packer.toBlob(docFile)
  downloadBlob(blob, `${sanitizeFilename(doc.title) || 'minutes'}.docx`)
}

// ── Component ─────────────────────────────────────────────
type ExportFormat = 'markdown' | 'text' | 'json' | 'pdf' | 'docx'

function DownloadIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="7 10 12 15 17 10" />
      <line x1="12" y1="15" x2="12" y2="3" />
    </svg>
  )
}

export function MinutesExporter({ document: doc }: MinutesExporterProps) {
  const [exported, setExported] = useState<ExportFormat | null>(null)
  const [loading, setLoading] = useState<ExportFormat | null>(null)

  const handleExport = async (format: ExportFormat) => {
    const safeName = sanitizeFilename(doc.title) || 'minutes'
    setLoading(format)
    try {
      switch (format) {
        case 'markdown':
          downloadFile(generateMarkdown(doc), `${safeName}.md`, 'text/markdown;charset=utf-8')
          break
        case 'text':
          downloadFile(generateText(doc), `${safeName}.txt`, 'text/plain;charset=utf-8')
          break
        case 'json':
          downloadFile(generateJson(doc), `${safeName}.json`, 'application/json;charset=utf-8')
          break
        case 'pdf':
          exportPdf(doc)
          break
        case 'docx':
          await exportDocx(doc)
          break
      }
      setExported(format)
      setTimeout(() => setExported(null), 2000)
    } finally {
      setLoading(null)
    }
  }

  const formats: { format: ExportFormat; label: string; ext: string }[] = [
    { format: 'markdown', label: 'Markdown', ext: '.md' },
    { format: 'text', label: 'テキスト', ext: '.txt' },
    { format: 'json', label: 'JSON', ext: '.json' },
    { format: 'pdf', label: 'PDF', ext: '.pdf' },
    { format: 'docx', label: 'Word', ext: '.docx' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
      <p style={{ fontSize: 'var(--text-subheadline)', fontWeight: 600, color: 'var(--color-foreground-secondary)', margin: 0, letterSpacing: 'var(--tracking-subheadline)' }}>
        エクスポート
      </p>
      <div style={{ display: 'flex', gap: 'var(--space-2)', flexWrap: 'wrap' }}>
        {formats.map(({ format, label, ext }) => (
          <Button
            key={format}
            variant="outline"
            size="sm"
            leftIcon={<DownloadIcon />}
            onClick={() => handleExport(format)}
            loading={loading === format}
            disabled={loading !== null}
            aria-label={`${label}形式でエクスポート (${ext})`}
          >
            {exported === format ? `✓ 完了` : `${label} (${ext})`}
          </Button>
        ))}
      </div>
      {formats.find((f) => f.format === 'pdf') && (
        <p style={{ fontSize: 'var(--text-caption-1)', color: 'var(--color-foreground-tertiary)', margin: 0 }}>
          ※ PDF はブラウザの印刷ダイアログから「PDFとして保存」を選択してください
        </p>
      )}
    </div>
  )
}
