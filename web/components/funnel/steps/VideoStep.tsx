'use client'

import { useEffect, useRef, useState } from 'react'
import { Step, VideoStepConfig } from '@/lib/funnel/types'
import { useSession } from '@/lib/funnel/session'
import { cn } from '@/lib/funnel/utils'

interface Props {
  step: Step
  onComplete: () => void
}

export default function VideoStep({ step, onComplete }: Props) {
  const config = step.config as VideoStepConfig
  const { trackEvent } = useSession()
  const videoRef = useRef<HTMLVideoElement>(null)
  const [canSkip, setCanSkip] = useState(false)
  const [showOverlayCta, setShowOverlayCta] = useState(false)
  const tracked10s = useRef(false)

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    const onTimeUpdate = () => {
      if (!tracked10s.current && video.currentTime >= 10) {
        tracked10s.current = true
        trackEvent('intro_video_10s', step.id)
      }
      if (config.skip_after_seconds && video.currentTime >= config.skip_after_seconds) {
        setCanSkip(true)
      }
      if (config.overlay_cta && video.currentTime >= config.overlay_cta.appears_at) {
        setShowOverlayCta(true)
      }
    }

    const onEnded = () => {
      trackEvent('intro_video_completed', step.id)
      if (config.transition === 'automatic') onComplete()
      else setCanSkip(true)
    }

    video.addEventListener('timeupdate', onTimeUpdate)
    video.addEventListener('ended', onEnded)
    return () => {
      video.removeEventListener('timeupdate', onTimeUpdate)
      video.removeEventListener('ended', onEnded)
    }
  }, [config, onComplete, step.id, trackEvent])

  const src = config.src_url ?? `/content/${config.content_id}`

  return (
    <div className="relative w-full h-full flex items-center justify-center bg-black">
      <video
        ref={videoRef}
        src={src}
        poster={config.poster_url}
        autoPlay={config.autoplay}
        muted={config.muted}
        controls={config.show_controls}
        playsInline
        className="w-full h-full object-cover"
      />

      {/* Skip button */}
      {canSkip && config.transition === 'manual' && (
        <button
          onClick={onComplete}
          className="absolute bottom-8 right-6 bg-white/10 backdrop-blur border border-white/20 text-white px-6 py-3 rounded-full text-sm font-medium hover:bg-white/20 transition"
        >
          Continuar →
        </button>
      )}

      {/* Overlay CTA */}
      {showOverlayCta && config.overlay_cta && (
        <button
          onClick={onComplete}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 bg-amber-500 hover:bg-amber-400 text-black font-bold px-8 py-4 rounded-full text-base transition shadow-lg"
        >
          {config.overlay_cta.text}
        </button>
      )}

      {/* No src fallback — placeholder for when content is not yet uploaded */}
      {!config.src_url && !config.content_id && (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-zinc-400">
          <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center">
            <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <p className="text-sm">Video pendiente de producción</p>
          <button
            onClick={onComplete}
            className="mt-2 bg-zinc-700 hover:bg-zinc-600 text-white px-6 py-2 rounded-full text-sm transition"
          >
            Continuar (dev)
          </button>
        </div>
      )}
    </div>
  )
}
