export type TranscriptionStatus = 'uploading' | 'transcribing' | 'generating' | 'completed' | 'failed'

export interface ActionItem {
  task: string
  assignee?: string
  dueDate?: string
}

export interface MinutesContent {
  discussedTopics: string[]
  decisions: string[]
  nextActions: ActionItem[]
}

export interface MinutesMetadata {
  status: TranscriptionStatus
  transcriptionId?: string
  audioUrl?: string
  transcription?: string
  minutes?: MinutesContent
  errorMessage?: string
  meetingDate?: string
}

export interface MinutesDocument {
  id: string
  title: string
  metadata: MinutesMetadata
  created_at: string
}
