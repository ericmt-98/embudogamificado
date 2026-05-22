// Fish Speech REST API client (self-hosted)
// Repo: https://github.com/fishaudio/fish-speech
// Run locally: docker run -p 8080:8080 fishaudio/fish-speech:latest
// Or on Runpod/Modal for production

const FISH_BASE = process.env.FISH_SPEECH_URL ?? 'http://localhost:8080'

export interface FishSpeechParams {
  text: string
  reference_id?: string  // voice ID from uploaded samples
  format?: 'mp3' | 'wav' | 'opus'
  latency?: 'normal' | 'balanced'
  streaming?: boolean
}

export async function fishGenerateAudio(params: FishSpeechParams): Promise<ArrayBuffer> {
  const res = await fetch(`${FISH_BASE}/v1/tts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text: params.text,
      reference_id: params.reference_id ?? null,
      format: params.format ?? 'mp3',
      latency: params.latency ?? 'normal',
      streaming: false,
    }),
  })

  if (!res.ok) {
    const err = await res.text()
    throw new Error(`Fish Speech TTS failed: ${res.status} — ${err}`)
  }

  return res.arrayBuffer()
}

export async function fishListVoices(): Promise<{ voice_id: string; name: string }[]> {
  const res = await fetch(`${FISH_BASE}/v1/reference-audio/list`)
  if (!res.ok) return []
  const data = await res.json()
  return (data.references ?? []).map((r: { id: string; name?: string }) => ({
    voice_id: r.id,
    name: r.name ?? r.id,
  }))
}
