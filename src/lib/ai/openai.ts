import OpenAI from 'openai'
import { DocumentType, Suggestion } from '@/types/document'
import { buildProofreadPrompt, buildStyleAnalysisPrompt, WritingStylePatterns } from './prompts'

export type { WritingStylePatterns }

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

function isSuggestion(value: unknown): value is Suggestion {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.id === 'string' &&
    ['spelling', 'grammar', 'style', 'structure'].includes(v.type as string) &&
    typeof v.original === 'string' &&
    typeof v.suggested === 'string' &&
    typeof v.explanation === 'string' &&
    typeof v.confidence === 'number' &&
    typeof v.position === 'object' &&
    v.position !== null &&
    typeof (v.position as Record<string, unknown>).start === 'number' &&
    typeof (v.position as Record<string, unknown>).end === 'number'
  )
}

function parseSuggestions(raw: string): Suggestion[] {
  try {
    const parsed: unknown = JSON.parse(raw.trim())
    if (!Array.isArray(parsed)) return []
    return parsed.filter(isSuggestion)
  } catch {
    return []
  }
}

function isWritingStylePatterns(value: unknown): value is WritingStylePatterns {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return (
    typeof v.formalityLevel === 'number' &&
    typeof v.averageSentenceLength === 'number' &&
    Array.isArray(v.commonPhrases)
  )
}

// corrected text を suggestions から再構築するのではなく、GPT に別途生成させると
// トークン消費が増えるため、suggestions を元に元テキストへの差分適用で生成する
function applyCorrections(content: string, suggestions: Suggestion[]): string {
  // position の信頼度が低いケースを考慮し、original→suggested の文字列置換で対応
  let corrected = content
  const sorted = [...suggestions].sort((a, b) => b.position.start - a.position.start)
  for (const s of sorted) {
    const before = corrected.slice(0, s.position.start)
    const after = corrected.slice(s.position.end)
    const target = corrected.slice(s.position.start, s.position.end)
    if (target === s.original) {
      corrected = before + s.suggested + after
    } else {
      // position がずれている場合は単純文字列置換にフォールバック
      corrected = corrected.replace(s.original, s.suggested)
    }
  }
  return corrected
}

export async function proofreadText(
  content: string,
  documentType: DocumentType,
  userStyle?: WritingStylePatterns | null
): Promise<{ corrected: string; suggestions: Suggestion[] }> {
  const prompt = buildProofreadPrompt(content, documentType, userStyle)

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.2,
    max_tokens: 2048,
  })

  const raw = response.choices[0]?.message?.content ?? '[]'
  const suggestions = parseSuggestions(raw)
  const corrected = applyCorrections(content, suggestions)

  return { corrected, suggestions }
}

export async function analyzeWritingStyle(content: string): Promise<WritingStylePatterns> {
  const prompt = buildStyleAnalysisPrompt(content)

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.1,
    max_tokens: 512,
  })

  const raw = response.choices[0]?.message?.content ?? '{}'
  try {
    const parsed: unknown = JSON.parse(raw.trim())
    if (isWritingStylePatterns(parsed)) return parsed
  } catch {
    // JSONパース失敗時はデフォルト値を返す
  }

  return { formalityLevel: 50, averageSentenceLength: 40, commonPhrases: [] }
}
