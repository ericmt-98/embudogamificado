import { NextRequest, NextResponse } from 'next/server'
import { runAgent, parseAgentJSON } from '@/lib/agents/client'
import { ESTRATEGA_SYSTEM, COPYWRITER_SYSTEM, CONSTRUCTOR_SYSTEM } from '@/lib/agents/prompts'

// Pipeline completo: Estratega → Copywriter → Constructor en un solo endpoint
// Devuelve SSE para streaming de progreso al cliente

export async function POST(req: NextRequest) {
  const { product, avatar, objective } = await req.json()

  const encoder = new TextEncoder()
  const stream = new ReadableStream({
    async start(controller) {
      function send(event: string, data: unknown) {
        const payload = `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`
        controller.enqueue(encoder.encode(payload))
      }

      try {
        // ── Agente Estratega ──────────────────────────────
        send('progress', { step: 'estratega', status: 'running', message: 'Diseñando arquitectura del embudo...' })

        const estrategaInput = `PRODUCTO:\n${JSON.stringify(product, null, 2)}\n\nAVATAR:\n${JSON.stringify(avatar, null, 2)}\n\nOBJETIVO:\n${objective}`
        const estrategaRaw = await runAgent(ESTRATEGA_SYSTEM, estrategaInput)
        const architecture = parseAgentJSON(estrategaRaw)
        send('progress', { step: 'estratega', status: 'done', data: architecture })

        // ── Agente Copywriter ─────────────────────────────
        send('progress', { step: 'copywriter', status: 'running', message: 'Generando guiones por step...' })

        const copywriterInput = `ARQUITECTURA:\n${JSON.stringify(architecture, null, 2)}\n\nPRODUCTO:\n${JSON.stringify(product, null, 2)}`
        const copywriterRaw = await runAgent(COPYWRITER_SYSTEM, copywriterInput, 12000)
        const scripts = parseAgentJSON(copywriterRaw)
        send('progress', { step: 'copywriter', status: 'done', data: scripts })

        // ── Agente Constructor ────────────────────────────
        send('progress', { step: 'constructor', status: 'running', message: 'Construyendo JSON del embudo...' })

        const constructorInput = `ARQUITECTURA:\n${JSON.stringify(architecture, null, 2)}\n\nGUIONES:\n${JSON.stringify(scripts, null, 2)}\n\nPRODUCTO:\n${JSON.stringify(product, null, 2)}`
        const constructorRaw = await runAgent(CONSTRUCTOR_SYSTEM, constructorInput, 16000)
        const result = parseAgentJSON<{
          funnel: unknown
          content_briefs: unknown[]
          warnings?: string[]
        }>(constructorRaw)
        send('progress', { step: 'constructor', status: 'done', data: result })

        // ── Resultado final ───────────────────────────────
        send('done', {
          architecture,
          scripts,
          funnel: result.funnel,
          content_briefs: result.content_briefs,
          warnings: result.warnings ?? [],
        })
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Error desconocido'
        send('error', { message })
      } finally {
        controller.close()
      }
    },
  })

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  })
}
