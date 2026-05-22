'use client'

import { useEffect } from 'react'
import { motion } from 'framer-motion'
import { Step, RedirectStepConfig } from '@/lib/funnel/types'
import { useSession } from '@/lib/funnel/session'

interface Props {
  step: Step
  onComplete: () => void
}

export default function RedirectStep({ step, onComplete }: Props) {
  const config = step.config as RedirectStepConfig
  const { trackEvent } = useSession()

  useEffect(() => {
    const t = setTimeout(() => {
      trackEvent('redirect_completed', step.id, { url: config.url })
      if (config.open_in === 'new_tab') {
        window.open(config.url, '_blank')
      } else {
        window.location.href = config.url
      }
      onComplete()
    }, config.delay_ms)
    return () => clearTimeout(t)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="w-full h-full flex flex-col items-center justify-center bg-zinc-950 gap-6">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-10 h-10 rounded-full border-2 border-amber-500 border-t-transparent"
      />
      <p className="text-zinc-400 text-sm">Redirigiendo...</p>
    </div>
  )
}
