export interface ElevenLabsVoice {
  voice_id: string
  name: string
}

export interface GenerateAudioParams {
  text: string
  voice_id: string
  model_id?: string
  stability?: number
  similarity_boost?: number
}

export interface AudioResult {
  content_id: string
  filename: string
  url: string // local /public/audio/ path or R2 URL
  duration_estimate_s: number
}

const ELEVENLABS_BASE = 'https://api.elevenlabs.io/v1'

function getApiKey() {
  const key = process.env.ELEVENLABS_API_KEY
  if (!key) throw new Error('ELEVENLABS_API_KEY not set')
  return key
}

export async function listVoices(): Promise<ElevenLabsVoice[]> {
  const res = await fetch(`${ELEVENLABS_BASE}/voices`, {
    headers: { 'xi-api-key': getApiKey() },
  })
  if (!res.ok) throw new Error(`ElevenLabs listVoices failed: ${res.status}`)
  const data = await res.json()
  return data.voices.map((v: { voice_id: string; name: string }) => ({
    voice_id: v.voice_id,
    name: v.name,
  }))
}

export async function generateAudio(params: GenerateAudioParams): Promise<ArrayBuffer> {
  const res = await fetch(`${ELEVENLABS_BASE}/text-to-speech/${params.voice_id}`, {
    method: 'POST',
    headers: {
      'xi-api-key': getApiKey(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      text: params.text,
      model_id: params.model_id ?? 'eleven_multilingual_v2',
      voice_settings: {
        stability: params.stability ?? 0.5,
        similarity_boost: params.similarity_boost ?? 0.75,
      },
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`ElevenLabs TTS failed: ${res.status} — ${err}`)
  }
  return res.arrayBuffer()
}

// Estimate duration from word count (avg ~130 words/min for conversational speech)
export function estimateDuration(text: string): number {
  const words = text.trim().split(/\s+/).length
  return Math.round((words / 130) * 60)
}
