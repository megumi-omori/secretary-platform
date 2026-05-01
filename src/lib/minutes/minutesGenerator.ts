import OpenAI from 'openai'
import { MinutesContent, ActionItem } from '@/types/minutes'
import { buildMinutesPrompt } from './minutesTemplates'

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

const fallback: MinutesContent = { discussedTopics: [], decisions: [], nextActions: [] }

function isActionItem(value: unknown): value is ActionItem {
  if (typeof value !== 'object' || value === null) return false
  const v = value as Record<string, unknown>
  return typeof v.task === 'string'
}

function parseMinutesContent(raw: string): MinutesContent {
  try {
    // Strip markdown code fences if the model wraps output in them
    const cleaned = raw.trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')
    const parsed: unknown = JSON.parse(cleaned)
    if (typeof parsed !== 'object' || parsed === null) return fallback

    const p = parsed as Record<string, unknown>
    const discussedTopics = Array.isArray(p.discussedTopics)
      ? (p.discussedTopics as unknown[]).filter((x): x is string => typeof x === 'string')
      : []
    const decisions = Array.isArray(p.decisions)
      ? (p.decisions as unknown[]).filter((x): x is string => typeof x === 'string')
      : []
    const nextActions = Array.isArray(p.nextActions)
      ? (p.nextActions as unknown[]).filter(isActionItem)
      : []

    return { discussedTopics, decisions, nextActions }
  } catch {
    return fallback
  }
}

export async function generateMinutes(transcription: string): Promise<MinutesContent> {
  console.log('[generateMinutes] called, transcription length:', transcription.length)
  const prompt = buildMinutesPrompt(transcription)

  console.log('[generateMinutes] calling OpenAI API...')
  let response
  try {
    response = await client.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.2,
      max_tokens: 2048,
    })
  } catch (err) {
    console.error('[generateMinutes] OpenAI API error:', err)
    throw err
  }

  console.log('[generateMinutes] OpenAI response received, finish_reason:', response.choices[0]?.finish_reason)
  const raw = response.choices[0]?.message?.content ?? '{}'
  console.log('[generateMinutes] raw output (first 300 chars):', raw.slice(0, 300))

  const result = parseMinutesContent(raw)
  console.log('[generateMinutes] parsed result:', JSON.stringify(result).slice(0, 300))
  return result
}
