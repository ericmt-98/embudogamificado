import Anthropic from '@anthropic-ai/sdk'

// Singleton — reutiliza la conexión entre requests del mismo worker
let _client: Anthropic | null = null

export function getAnthropicClient() {
  if (!_client) {
    _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  }
  return _client
}

export const MODEL = 'claude-sonnet-4-6'

export async function runAgent(
  systemPrompt: string,
  userMessage: string,
  maxTokens = 8000
): Promise<string> {
  const client = getAnthropicClient()
  const response = await client.messages.create({
    model: MODEL,
    max_tokens: maxTokens,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  })
  const block = response.content[0]
  if (block.type !== 'text') throw new Error('Unexpected response type from Claude')
  return block.text
}

export function parseAgentJSON<T>(raw: string): T {
  // Strip markdown code fences if present
  const cleaned = raw.replace(/^```(?:json)?\n?/m, '').replace(/\n?```$/m, '').trim()
  return JSON.parse(cleaned) as T
}
