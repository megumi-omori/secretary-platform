import OpenAI from 'openai'

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
})

export async function optimizePrompt(query: string): Promise<string> {
  const currentYear = new Date().getFullYear()
  const currentDate = new Date().toLocaleDateString('ja-JP', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: `You are a research query optimizer. Today is ${currentDate}. Rewrite the user's query into an effective search query that emphasizes finding the LATEST information from ${currentYear}. Always include temporal markers like "${currentYear}" or "最新" or "latest ${currentYear}" in the optimized query to ensure recent results. Return only the optimized query string, nothing else.`,
      },
      {
        role: 'user',
        content: query,
      },
    ],
    temperature: 0.2,
    max_tokens: 256,
  })

  const optimized = response.choices[0]?.message?.content?.trim() ?? query
  return optimized
}
