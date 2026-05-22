import { NextRequest, NextResponse } from 'next/server'
import { runAgent, parseAgentJSON } from '@/lib/agents/client'
import { ESTRATEGA_SYSTEM } from '@/lib/agents/prompts'

export async function POST(req: NextRequest) {
  try {
    const { product, avatar, objective } = await req.json()

    if (!product || !avatar || !objective) {
      return NextResponse.json({ error: 'Faltan campos: product, avatar, objective' }, { status: 400 })
    }

    const userMessage = `
PRODUCTO:
${JSON.stringify(product, null, 2)}

AVATAR:
${JSON.stringify(avatar, null, 2)}

OBJETIVO DE CONVERSIÓN:
${objective}
`.trim()

    const raw = await runAgent(ESTRATEGA_SYSTEM, userMessage)
    const architecture = parseAgentJSON(raw)

    return NextResponse.json({ architecture })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
