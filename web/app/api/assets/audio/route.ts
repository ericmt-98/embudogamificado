import { NextRequest, NextResponse } from 'next/server'
import { ttsGenerate, estimateDuration, getProvider } from '@/lib/agents/tts'
import { writeFile, mkdir } from 'fs/promises'
import { join } from 'path'

// POST /api/assets/audio
// Body: { text, voice_id, content_id, stability?, similarity_boost? }
// Provider selected automatically via TTS_PROVIDER env (or auto-detect from keys)

export async function POST(req: NextRequest) {
  try {
    const { text, voice_id, content_id, stability, similarity_boost } = await req.json()

    if (!text || !voice_id || !content_id) {
      return NextResponse.json(
        { error: 'Faltan campos: text, voice_id, content_id' },
        { status: 400 }
      )
    }

    const audioBuffer = await ttsGenerate({ text, voice_id, stability, similarity_boost })

    const audioDir = join(process.cwd(), 'public', 'audio')
    await mkdir(audioDir, { recursive: true })

    const filename = `${content_id}.mp3`
    const filepath = join(audioDir, filename)
    await writeFile(filepath, Buffer.from(audioBuffer))

    return NextResponse.json({
      content_id,
      filename,
      url: `/audio/${filename}`,
      duration_estimate_s: estimateDuration(text),
      provider: getProvider(),
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
