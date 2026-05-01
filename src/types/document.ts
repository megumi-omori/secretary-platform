export type DocumentType = 'email' | 'report' | 'proposal' | 'general'

export interface Suggestion {
  id: string
  type: 'spelling' | 'grammar' | 'style' | 'structure'
  original: string
  suggested: string
  explanation: string
  position: { start: number; end: number }
  confidence: number
}

export interface ProofreadResponse {
  documentId?: string
  original: string
  corrected: string
  suggestions: Suggestion[]
  writingStyleMatch: number // 0–100
}

export interface WritingStyleData {
  sampleCount: number
  formalityLevel: number | null // 0–100
  averageSentenceLength: number | null
  updatedAt: string
}

export interface ProofreadHistoryItem {
  id: string
  title: string
  original_content: string | null
  processed_content: string | null
  metadata: import('@/types/database').Json | null
  created_at: string
}
