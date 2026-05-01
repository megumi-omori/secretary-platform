interface PerplexityMessage {
  role: 'system' | 'user' | 'assistant'
  content: string
}

interface PerplexityRequestBody {
  model: string
  messages: PerplexityMessage[]
  search_recency_filter: string
  return_citations: boolean
}

interface PerplexityResponse {
  citations?: string[]
  choices: Array<{
    message: {
      content: string | null
    }
  }>
}

export async function searchWeb(
  optimizedQuery: string
): Promise<{ text: string; citations: string[] }> {
  if (!process.env.PERPLEXITY_API_KEY) {
    throw new Error('PERPLEXITY_API_KEY が設定されていません')
  }

  const currentYear = new Date().getFullYear()
  const currentDate = new Date().toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const body: PerplexityRequestBody = {
    model: 'sonar',
    messages: [
      {
        role: 'system',
        content: `You are a research assistant. Today is ${currentDate}. Provide comprehensive, factual information focusing on the MOST RECENT sources from ${currentYear} or late ${currentYear - 1}. Prioritize recent news, updates, and developments. Cite your sources with URLs.`,
      },
      {
        role: 'user',
        content: optimizedQuery,
      },
    ],
    search_recency_filter: 'year',
    return_citations: true,
  }

  const res = await fetch('https://api.perplexity.ai/chat/completions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.PERPLEXITY_API_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText)
    throw new Error(`Perplexity API エラー (${res.status}): ${errText}`)
  }

  const data = (await res.json()) as PerplexityResponse
  const text = data.choices[0]?.message?.content ?? ''
  const citations: string[] = Array.isArray(data.citations) ? data.citations : []

  return { text, citations }
}
