import { NextRequest, NextResponse } from 'next/server'
import { runAgent, parseAgentJSON } from '@/lib/agents/client'
import { CONSTRUCTOR_SYSTEM } from '@/lib/agents/prompts'

export async function POST(req: NextRequest) {
  try {
    const { architecture, scripts, product } = await req.json()

    if (!architecture || !scripts) {
      return NextResponse.json({ error: 'Faltan campos: architecture, scripts' }, { status: 400 })
    }

    const userMessage = `
ARQUITECTURA (del Agente Estratega):
${JSON.stringify(architecture, null, 2)}

GUIONES (del Agente Copywriter):
${JSON.stringify(scripts, null, 2)}

PRODUCTO:
${JSON.stringify(product, null, 2)}
`.trim()

    const raw = await runAgent(CONSTRUCTOR_SYSTEM, userMessage, 16000)
    const result = parseAgentJSON(raw)

    return NextResponse.json(result)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
