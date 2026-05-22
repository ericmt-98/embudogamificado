import { NextRequest, NextResponse } from 'next/server'
import { execFile } from 'child_process'
import { promisify } from 'util'
import { join } from 'path'
import { mkdir } from 'fs/promises'

const execFileAsync = promisify(execFile)

// POST /api/assets/render
// Body: { composition: 'ProductDemo' | 'WhatsAppChat', props: object, output_id: string }
// Renders a Remotion composition to MP4 and saves to /public/video/

export async function POST(req: NextRequest) {
  try {
    const { composition, props, output_id } = await req.json()

    if (!composition || !output_id) {
      return NextResponse.json({ error: 'Faltan: composition, output_id' }, { status: 400 })
    }

    const videoDir = join(process.cwd(), 'public', 'video')
    await mkdir(videoDir, { recursive: true })

    const outputPath = join(videoDir, `${output_id}.mp4`)
    const videoPackagePath = join(process.cwd(), '..', 'packages', 'video')

    // Remotion CLI: npx remotion render <entry> <composition> <output> --props='{...}'
    await execFileAsync('npx', [
      'remotion', 'render',
      join(videoPackagePath, 'src', 'Root.tsx'),
      composition,
      outputPath,
      `--props=${JSON.stringify(props ?? {})}`,
      '--log=quiet',
    ], {
      cwd: videoPackagePath,
      timeout: 120_000,
    })

    return NextResponse.json({
      output_id,
      url: `/video/${output_id}.mp4`,
      composition,
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Error desconocido'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
