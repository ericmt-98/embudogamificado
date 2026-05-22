import { NextRequest, NextResponse } from 'next/server'
import { runAgent, parseAgentJSON } from '@/lib/agents/client'
import { COPYWRITER_SYSTEM } from '@/lib/agents/prompts'

export async function POST(req: NextRequest) {
  try {
    const { architecture, product } = await req.json()

    if (!architecture || !product) {
      return NextResponse.json({ error: 'Faltan campos: architecture, product' }, { status: 400 })
    }

    const userMessage = `
ARQUITECTURA DEL EMBUDO (del Agente Estratega):
${JSON.stringify(architecture, null, 2)}

PRODUCTO:
${JSON.stringify(product, null, 2)}
`.trim()

    const raw = await runAgent(COPYWRITER_SYSTEM, userMessage, 12000)
    const scripts = parseAgentJSON(raw)

    return NextResponse.json({ scripts })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
