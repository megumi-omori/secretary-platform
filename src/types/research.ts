export type ResearchStatus = 'completed' | 'failed'

export interface Source {
  title: string
  url: string
  excerpt: string
  publishedDate?: string
}

export interface ResearchSummary {
  overview: string
  keyPoints: string[]
  details: string
  relatedTopics: string[]
}

export interface ResearchMetadata {
  status: ResearchStatus
  query: string
  optimizedQuery?: string
  summary?: ResearchSummary
  sources?: Source[]
  errorMessage?: string
}

export interface ResearchDocument {
  id: string
  title: string
  metadata: ResearchMetadata
  created_at: string
}
