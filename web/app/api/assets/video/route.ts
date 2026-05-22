import { NextRequest, NextResponse } from 'next/server'
import { createVideoJob, getVideoStatus } from '@/lib/agents/heygen'

// POST /api/assets/video — Inicia un job de generación de video en HeyGen
// GET  /api/assets/video?video_id=xxx — Consulta el estado del job

export async function POST(req: NextRequest) {
  try {
    const { script, avatar_id, voice_id, ratio } = await req.json()

    if (!script || !avatar_id) {
      return NextResponse.json({ error: 'Faltan campos: script, avatar_id' }, { status: 400 })
    }

    const video_id = await createVideoJob({ script, avatar_id, voice_id, ratio })

    return NextResponse.json({
      video_id,
      status: 'pending',
      message: 'Job creado. Consulta el estado en GET /api/assets/video?video_id=' + video_id,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

export async function GET(req: NextRequest) {
  try {
    const video_id = req.nextUrl.searchParams.get('video_id')
    if (!video_id) {
      return NextResponse.json({ error: 'Falta parámetro: video_id' }, { status: 400 })
    }

    const job = await getVideoStatus(video_id)
    return NextResponse.json(job)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
