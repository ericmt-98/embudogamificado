import { NextResponse } from 'next/server'
import { ttsListVoices } from '@/lib/agents/tts'

export async function GET() {
  try {
    const voices = await ttsListVoices()
    return NextResponse.json({ voices })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
