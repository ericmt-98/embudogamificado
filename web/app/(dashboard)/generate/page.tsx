'use client'

import React, { useState } from 'react'
import { cn } from '@/lib/funnel/utils'

// Product brief for Factura Invisible — hardcoded for Phase 1
// In Phase 2+ this comes from the builder form
const FACTURA_INVISIBLE_BRIEF = {
  product: {
    name: 'Factura Invisible',
    description: 'Sistema Zero-UI de enrutamiento y trazabilidad de facturas CFDI 4.0 para despachos contables mexicanos. El asesor reenvía un correo con XML/PDF; el sistema parsea el XML, identifica el RFC receptor, enruta al cliente correcto, entrega la factura y guarda evidencia completa (hash SHA-256, UUID CFDI, timestamps, respuesta del cliente).',
    what_it_does: [
      'Recepción de correos por Mailgun webhook',
      'Parsing de CFDI 4.0 desde XML',
      'Ruteo automático por RFC receptor',
      'Envío automático al cliente final',
      'Tracking de respuestas con VERP',
      'Buzón consolidado por sociedad emisora',
      'Exportación .eml en ZIP',
      'Multi-despacho, multi-asesor, multi-sociedad',
      'Panel Streamlit de administración',
      'Auditoría con hash SHA-256, UUID CFDI, timestamps',
    ],
    what_it_does_NOT: [
      'No valida CFDI contra SAT',
      'No timbra facturas',
      'No descarga CFDI del SAT',
      'No hace contabilidad ni genera pólizas',
      'No reemplaza Contpaqi, Aspel, Bind, Alegra, QuickBooks',
    ],
    positioning: 'Complemento operativo y de trazabilidad. Se sienta antes del ERP, en el flujo de correo.',
    reptilian_code: 'Control + Seguridad',
  },
  avatar: {
    role: 'Dueño, socio o gerente operativo de un despacho contable mexicano',
    size: '10 a 100+ clientes activos, 2 o más asesores',
    pain_visible: 'Mis asesores pierden tiempo reenviando facturas y buscando a qué cliente corresponde cada CFDI',
    pain_real: 'No tengo control ni evidencia completa de qué factura llegó, quién la mandó, a qué cliente se entregó, cuándo y si el cliente respondió',
    fears: ['Auditoría de materialidad SAT', 'Reforma Fiscal 2026', 'Errores silenciosos que cuestan clientes'],
    tools: 'Contpaqi, Aspel, Excel, Gmail/Outlook',
    resistance: 'No quiere migrar de ERP ni cambiar la forma de trabajar de sus asesores',
  },
  objective: 'Embudo de diagnóstico consultivo sin precio. CTA: "Solicitar diagnóstico de trazabilidad CFDI". Capturar: nombre, email, WhatsApp, nombre del despacho, tamaño, flujo actual y dolor principal.',
}

type AgentStatus = 'idle' | 'running' | 'done' | 'error'

interface AgentState {
  status: AgentStatus
  data?: unknown
  message?: string
}

interface PipelineResult {
  architecture: unknown
  scripts: unknown
  funnel: unknown
  content_briefs: ContentBrief[]
  warnings: string[]
}

interface ContentBrief {
  content_id: string
  type: 'audio' | 'video' | 'image'
  step_id: string
  element: string
  script: string
  duration_target_s: number
  notes: string
}

interface AudioJob {
  content_id: string
  status: 'idle' | 'generating' | 'done' | 'error'
  url?: string
  error?: string
}

interface BuildSectionsParams {
  running: boolean
  agents: Record<string, AgentState>
  error: string
  warnings: string[]
  audioBriefs: ContentBrief[]
  videoBriefs: ContentBrief[]
  result: PipelineResult | null
  expanded: string | null
  voiceId: string
  audioJobs: Record<string, AudioJob>
  setVoiceId: (v: string) => void
  setExpanded: (v: string | null) => void
  runPipeline: () => void
  generateAudio: (b: ContentBrief) => void
}

function buildSections(p: BuildSectionsParams): React.ReactNode[] {
  const rows: React.ReactNode[] = []

  rows.push(
    <button
      key="run"
      onClick={p.runPipeline}
      disabled={p.running}
      className={cn(
        'flex items-center justify-center gap-2 font-bold py-4 rounded-full text-base transition',
        p.running
          ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
          : 'bg-amber-500 hover:bg-amber-400 text-black'
      )}
    >
      {p.running ? '⏳ Ejecutando pipeline...' : 'Ejecutar pipeline completo'}
    </button>
  )

  rows.push(
    <div key="agents" className="flex flex-col gap-3">
      {[
        { key: 'estratega', label: 'Agente Estratega', desc: 'Arquitectura · código reptil · secuencia de steps · variante A/B' },
        { key: 'copywriter', label: 'Agente Copywriter', desc: 'Guiones por step · 3 historias · escalera emocional' },
        { key: 'builder', label: 'Agente Constructor', desc: 'Funnel JSON · content briefs · validaciones' },
      ].map(({ key, label, desc }) => (
        <AgentRow
          key={key}
          label={label}
          desc={desc}
          state={p.agents[key]}
          expanded={p.expanded === key}
          onToggle={() => p.setExpanded(p.expanded === key ? null : key)}
        />
      ))}
    </div>
  )

  if (p.error) {
    rows.push(
      <div key="error" className="bg-red-950/50 border border-red-700 rounded-xl p-4 text-red-300 text-sm">
        {p.error}
      </div>
    )
  }

  if (p.warnings.length > 0) {
    rows.push(
      <div key="warnings" className="bg-amber-950/30 border border-amber-700/50 rounded-xl p-4 flex flex-col gap-2">
        <p className="text-amber-400 font-semibold text-sm">⚠ Advertencias del Constructor</p>
        {p.warnings.map((w, i) => (
          <p key={i} className="text-amber-300/70 text-xs">{w}</p>
        ))}
      </div>
    )
  }

  if (p.audioBriefs.length > 0) {
    rows.push(
      <div key="audio" className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Audios de WhatsApp ({p.audioBriefs.length})</h2>
          <input
            type="text"
            placeholder="ElevenLabs Voice ID"
            value={p.voiceId}
            onChange={(e) => p.setVoiceId(e.target.value)}
            className="bg-zinc-900 border border-zinc-700 text-white rounded-lg px-3 py-2 text-sm w-48 focus:outline-none focus:border-amber-500"
          />
        </div>
        {p.audioBriefs.map((brief) => {
          const job = p.audioJobs[brief.content_id]
          return (
            <div key={brief.content_id} className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium text-sm text-white">{brief.element}</p>
                  <p className="text-zinc-500 text-xs mt-0.5">{brief.step_id} · ~{brief.duration_target_s}s</p>
                </div>
                <button
                  onClick={() => p.generateAudio(brief)}
                  disabled={job?.status === 'generating' || job?.status === 'done'}
                  className={cn(
                    'flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium transition shrink-0',
                    job?.status === 'done'
                      ? 'bg-green-900/50 text-green-400 cursor-default'
                      : job?.status === 'generating'
                      ? 'bg-zinc-700 text-zinc-400 cursor-not-allowed'
                      : 'bg-amber-500 hover:bg-amber-400 text-black'
                  )}
                >
                  {job?.status === 'done' ? '✓ Generado' : job?.status === 'generating' ? '⏳ Generando...' : 'Generar audio'}
                </button>
              </div>
              <p className="text-zinc-400 text-xs leading-relaxed bg-zinc-800/50 rounded-lg p-3 italic">
                &ldquo;{brief.script.slice(0, 200)}{brief.script.length > 200 ? '…' : ''}&rdquo;
              </p>
              {job?.status === 'done' && job.url && (
                <div className="flex items-center gap-2">
                  <span className="text-amber-400">🔊</span>
                  <audio controls src={job.url} className="flex-1 h-8" />
                </div>
              )}
              {job?.status === 'error' && (
                <p className="text-red-400 text-xs">{job.error}</p>
              )}
              {brief.notes && (
                <p className="text-zinc-600 text-xs">Nota: {brief.notes}</p>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  if (p.videoBriefs.length > 0) {
    rows.push(
      <div key="video" className="flex flex-col gap-4">
        <h2 className="font-semibold">Videos — HeyGen ({p.videoBriefs.length})</h2>
        <p className="text-zinc-500 text-xs">
          Conecta tu HEYGEN_API_KEY en .env.local para habilitar generación automática.
        </p>
        {p.videoBriefs.map((brief) => (
          <div key={brief.content_id} className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800 flex flex-col gap-2">
            <p className="font-medium text-sm">{brief.element}</p>
            <p className="text-zinc-400 text-xs leading-relaxed bg-zinc-800/50 rounded-lg p-3 italic">
              &ldquo;{brief.script.slice(0, 300)}{brief.script.length > 300 ? '…' : ''}&rdquo;
            </p>
            <p className="text-zinc-600 text-xs">~{brief.duration_target_s}s · {brief.notes}</p>
          </div>
        ))}
      </div>
    )
  }

  if (p.result?.funnel) {
    rows.push(
      <button
        key="download"
        onClick={() => {
          const blob = new Blob([JSON.stringify(p.result!.funnel, null, 2)], { type: 'application/json' })
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = 'funnel.json'
          a.click()
        }}
        className="bg-zinc-800 hover:bg-zinc-700 text-white font-medium py-3 rounded-full text-sm transition"
      >
        Descargar funnel.json
      </button>
    )
  }

  return rows
}

export default function GeneratePage() {
  const [agents, setAgents] = useState<Record<string, AgentState>>({
    estratega: { status: 'idle' },
    copywriter: { status: 'idle' },
    builder: { status: 'idle' },
  })
  const [result, setResult] = useState<PipelineResult | null>(null)
  const [running, setRunning] = useState(false)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [voiceId, setVoiceId] = useState('')
  const [audioJobs, setAudioJobs] = useState<Record<string, AudioJob>>({})
  const [error, setError] = useState('')

  function setAgent(name: string, state: Partial<AgentState>) {
    setAgents((prev) => ({ ...prev, [name]: { ...prev[name], ...state } }))
  }

  async function runPipeline() {
    setRunning(true)
    setResult(null)
    setError('')
    setAgents({
      estratega: { status: 'idle' },
      copywriter: { status: 'idle' },
      builder: { status: 'idle' },
    })

    try {
      const res = await fetch('/api/agents/pipeline', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(FACTURA_INVISIBLE_BRIEF),
      })

      const reader = res.body?.getReader()
      const decoder = new TextDecoder()
      if (!reader) throw new Error('No response body')

      let buffer = ''
      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })

        const parts = buffer.split('\n\n')
        buffer = parts.pop() ?? ''

        for (const part of parts) {
          const lines = part.trim().split('\n')
          const eventLine = lines.find((l) => l.startsWith('event:'))
          const dataLine = lines.find((l) => l.startsWith('data:'))
          if (!eventLine || !dataLine) continue

          const event = eventLine.replace('event:', '').trim()
          const data = JSON.parse(dataLine.replace('data:', '').trim())

          if (event === 'progress') {
            // 'constructor' is reserved — map to 'builder'
            const key = data.step === 'constructor' ? 'builder' : data.step
            setAgent(key, {
              status: data.status,
              message: data.message,
              data: data.data,
            })
          } else if (event === 'done') {
            setResult(data as PipelineResult)
            const jobs: Record<string, AudioJob> = {}
            ;(data.content_briefs as ContentBrief[])
              .filter((b) => b.type === 'audio')
              .forEach((b) => { jobs[b.content_id] = { content_id: b.content_id, status: 'idle' } })
            setAudioJobs(jobs)
          } else if (event === 'error') {
            setError(data.message)
          }
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error desconocido')
    } finally {
      setRunning(false)
    }
  }

  async function generateAudio(brief: ContentBrief) {
    if (!voiceId) {
      setError('Ingresa un Voice ID de ElevenLabs antes de generar audio.')
      return
    }
    setAudioJobs((prev) => ({ ...prev, [brief.content_id]: { ...prev[brief.content_id], status: 'generating' } }))
    try {
      const res = await fetch('/api/assets/audio', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: brief.script, voice_id: voiceId, content_id: brief.content_id }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      setAudioJobs((prev) => ({ ...prev, [brief.content_id]: { ...prev[brief.content_id], status: 'done', url: data.url } }))
    } catch (err) {
      setAudioJobs((prev) => ({
        ...prev,
        [brief.content_id]: { ...prev[brief.content_id], status: 'error', error: err instanceof Error ? err.message : 'Error' },
      }))
    }
  }

  const audioBriefs = result?.content_briefs.filter((b) => b.type === 'audio') ?? []
  const videoBriefs = result?.content_briefs.filter((b) => b.type === 'video') ?? []
  const warnings = result?.warnings ?? []

  const sections = buildSections({
    running, agents, error, warnings, audioBriefs, videoBriefs,
    result, expanded, voiceId, audioJobs, setVoiceId,
    setExpanded, runPipeline, generateAudio,
  })

  return (
    <div className="min-h-screen bg-zinc-950 text-white px-6 py-10">
      <div className="max-w-3xl mx-auto flex flex-col gap-8">
        <div>
          <h1 className="text-2xl font-bold">Pipeline de generación — Factura Invisible</h1>
          <p className="text-zinc-400 text-sm mt-1">
            Estratega → Copywriter → Constructor → ElevenLabs → HeyGen
          </p>
        </div>
        {sections}
      </div>
    </div>
  )
}

function AgentRow({
  label, desc, state, expanded, onToggle,
}: {
  label: string
  desc: string
  state: AgentState
  expanded: boolean
  onToggle: () => void
}) {
  const iconMap: Record<AgentStatus, string> = {
    idle: '○',
    running: '⏳',
    done: '✓',
    error: '✗',
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden">
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 px-4 py-3 text-left"
      >
        <span className={cn(
          'text-base w-5 text-center',
          state.status === 'done' && 'text-green-400',
          state.status === 'running' && 'text-amber-400',
          state.status === 'error' && 'text-red-400',
          state.status === 'idle' && 'text-zinc-600',
        )}>{iconMap[state.status]}</span>
        <div className="flex-1">
          <p className="font-medium text-sm text-white">{label}</p>
          <p className="text-zinc-500 text-xs">{state.message ?? desc}</p>
        </div>
        {!!state.data && <span className="text-zinc-500 text-xs">{expanded ? '▲' : '▼'}</span>}
      </button>
      {expanded && !!state.data && (
        <div className="overflow-hidden">
          <pre className="text-xs text-zinc-400 bg-zinc-950 p-4 overflow-x-auto max-h-64 overflow-y-auto">
            {JSON.stringify(state.data as object, null, 2)}
          </pre>
        </div>
      )}
    </div>
  )
}

function WarningsBlock({ warnings }: { warnings: string[] }) {
  if (warnings.length === 0) return null
  return (
    <div className="bg-amber-950/30 border border-amber-700/50 rounded-xl p-4 flex flex-col gap-2">
      <p className="text-amber-400 font-semibold text-sm">⚠ Advertencias del Constructor</p>
      {warnings.map((w, i) => (
        <p key={i} className="text-amber-300/70 text-xs">{w}</p>
      ))}
    </div>
  )
}
