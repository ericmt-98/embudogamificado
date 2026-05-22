const HEYGEN_BASE = 'https://api.heygen.com/v2'

function getApiKey() {
  const key = process.env.HEYGEN_API_KEY
  if (!key) throw new Error('HEYGEN_API_KEY not set')
  return key
}

export interface HeyGenAvatar {
  avatar_id: string
  avatar_name: string
  preview_image_url: string
}

export interface GenerateVideoParams {
  script: string
  avatar_id: string
  voice_id?: string // HeyGen voice (different from ElevenLabs)
  background_color?: string
  ratio?: '9:16' | '16:9' | '1:1'
}

export interface VideoJob {
  video_id: string
  status: 'pending' | 'processing' | 'completed' | 'failed'
  video_url?: string
  thumbnail_url?: string
  error?: string
}

export async function listAvatars(): Promise<HeyGenAvatar[]> {
  const res = await fetch(`${HEYGEN_BASE}/avatars`, {
    headers: { 'X-Api-Key': getApiKey() },
  })
  if (!res.ok) throw new Error(`HeyGen listAvatars failed: ${res.status}`)
  const data = await res.json()
  return data.data?.avatars ?? []
}

export async function createVideoJob(params: GenerateVideoParams): Promise<string> {
  const res = await fetch(`${HEYGEN_BASE}/video/generate`, {
    method: 'POST',
    headers: {
      'X-Api-Key': getApiKey(),
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      video_inputs: [
        {
          character: {
            type: 'avatar',
            avatar_id: params.avatar_id,
            avatar_style: 'normal',
          },
          voice: {
            type: 'text',
            input_text: params.script,
            ...(params.voice_id ? { voice_id: params.voice_id } : {}),
          },
          background: {
            type: 'color',
            value: params.background_color ?? '#0a0a0a',
          },
        },
      ],
      dimension: ratioToDimension(params.ratio ?? '9:16'),
    }),
  })
  if (!res.ok) {
    const err = await res.text()
    throw new Error(`HeyGen createJob failed: ${res.status} — ${err}`)
  }
  const data = await res.json()
  return data.data?.video_id
}

export async function getVideoStatus(videoId: string): Promise<VideoJob> {
  const res = await fetch(`${HEYGEN_BASE}/video_status.get?video_id=${videoId}`, {
    headers: { 'X-Api-Key': getApiKey() },
  })
  if (!res.ok) throw new Error(`HeyGen getStatus failed: ${res.status}`)
  const data = await res.json()
  return {
    video_id: videoId,
    status: data.data?.status ?? 'pending',
    video_url: data.data?.video_url,
    thumbnail_url: data.data?.thumbnail_url,
    error: data.data?.error,
  }
}

function ratioToDimension(ratio: string) {
  const map: Record<string, { width: number; height: number }> = {
    '9:16': { width: 720, height: 1280 },
    '16:9': { width: 1280, height: 720 },
    '1:1': { width: 720, height: 720 },
  }
  return map[ratio] ?? map['9:16']
}
