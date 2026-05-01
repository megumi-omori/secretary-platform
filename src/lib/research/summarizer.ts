import OpenAI from 'openai'
import type { ResearchSummary, Source } from '@/types/research'

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

function extractDomain(url: string): string {
  try {
    const parsed = new URL(url)
    return parsed.hostname
  } catch {
    return url
  }
}

function parseSummaryResponse(raw: string): ResearchSummary {
  const fallback: ResearchSummary = {
    overview: '',
    keyPoints: [],
    details: '',
    relatedTopics: [],
  }

  try {
    const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
    const parsed: unknown = JSON.parse(cleaned)
    if (typeof parsed !== 'object' || parsed === null) return fallback

    const p = parsed as Record<string, unknown>
    return {
      overview: typeof p.overview === 'string' ? p.overview : '',
      keyPoints: Array.isArray(p.keyPoints)
        ? (p.keyPoints as unknown[]).filter((x): x is string => typeof x === 'string')
        : [],
      details: typeof p.details === 'string' ? p.details : '',
      relatedTopics: Array.isArray(p.relatedTopics)
        ? (p.relatedTopics as unknown[]).filter((x): x is string => typeof x === 'string')
        : [],
    }
  } catch {
    return fallback
  }
}

export async function generateResearchSummary(
  query: string,
  rawText: string,
  citations: string[]
): Promise<{ summary: ResearchSummary; sources: Source[] }> {
  const currentYear = new Date().getFullYear()

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `あなたはリサーチアシスタントです。現在は${currentYear}年です。提供されたリサーチ結果（最新情報優先）を以下のJSON形式で構造化してください。古い情報よりも${currentYear}年や直近の情報を優先して要約してください。\n\n{\n  "overview": "全体的な概要（1-2段落）",\n  "keyPoints": ["重要ポイント1", "重要ポイント2", "重要ポイント3"],\n  "details": "詳細な説明",\n  "relatedTopics": ["関連トピック1", "関連トピック2", "関連トピック3"]\n}\n\nkeyPointsは3〜5項目、relatedTopicsは3〜5項目にしてください。JSONのみを返してください。`,
      },
      {
        role: 'user',
        content: `クエリ: ${query}\n\nリサーチ結果:\n${rawText}`,
      },
    ],
    temperature: 0.2,
    max_tokens: 2048,
  })

  const raw = response.choices[0]?.message?.content ?? '{}'
  const summary = parseSummaryResponse(raw)

  const sources: Source[] = citations.map((url) => ({
    title: extractDomain(url),
    url,
    excerpt: '',
  }))

  return { summary, sources }
}
