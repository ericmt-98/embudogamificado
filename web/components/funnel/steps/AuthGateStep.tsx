'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Step, AuthGateStepConfig } from '@/lib/funnel/types'
import { useSession } from '@/lib/funnel/session'
import { cn } from '@/lib/funnel/utils'
import { Lock, Unlock } from 'lucide-react'

interface Props {
  step: Step
  onComplete: () => void
}

export default function AuthGateStep({ step, onComplete }: Props) {
  const config = step.config as AuthGateStepConfig
  const { setLeadData, credentialsFromChat, trackEvent } = useSession()
  const [values, setValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {}
    config.fields.forEach((f) => {
      init[f.name] = config.prefill_from_chat
        ? (credentialsFromChat[f.name] ?? f.prefilled_value ?? '')
        : (f.prefilled_value ?? '')
    })
    return init
  })
  const [unlocked, setUnlocked] = useState(false)
  const [error, setError] = useState('')

  trackEvent('lead_form_started', step.id)

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    // Basic validation
    for (const field of config.fields) {
      if (field.type === 'email' && values[field.name] && !values[field.name].includes('@')) {
        setError('Ingresa un email válido.')
        return
      }
      if (!values[field.name]?.trim()) {
        setError(`El campo "${field.label}" es requerido.`)
        return
      }
    }

    if (config.capture_lead) {
      const leadFields: Record<string, string> = {}
      config.fields.forEach((f) => { leadFields[f.name] = values[f.name] })
      setLeadData(leadFields)
    }

    trackEvent('lead_form_completed', step.id, { fields: Object.keys(values) })
    setUnlocked(true)
    setTimeout(onComplete, 900)
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-6 py-12 bg-zinc-950">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md flex flex-col gap-6"
      >
        {/* Icon */}
        <div className="flex justify-center">
          <motion.div
            animate={unlocked ? { scale: [1, 1.2, 1], rotate: [0, -10, 10, 0] } : {}}
            transition={{ duration: 0.5 }}
            className={cn(
              'w-16 h-16 rounded-full flex items-center justify-center transition-colors duration-500',
              unlocked ? 'bg-amber-500' : 'bg-zinc-800'
            )}
          >
            {unlocked ? (
              <Unlock className="w-8 h-8 text-black" />
            ) : (
              <Lock className="w-8 h-8 text-zinc-300" />
            )}
          </motion.div>
        </div>

        {/* Headline */}
        <div className="text-center">
          <h2 className="text-2xl font-bold text-white">{config.headline}</h2>
          {config.subheadline && (
            <p className="mt-2 text-zinc-400 text-sm">{config.subheadline}</p>
          )}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          {config.fields.map((field) => (
            <div key={field.name} className="flex flex-col gap-1">
              <label className="text-zinc-400 text-xs font-medium">{field.label}</label>
              <input
                type={field.type}
                value={values[field.name] ?? ''}
                placeholder={field.placeholder ?? field.label}
                onChange={(e) => setValues((v) => ({ ...v, [field.name]: e.target.value }))}
                className="bg-zinc-900 border border-zinc-700 text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-amber-500 transition placeholder:text-zinc-600"
                disabled={unlocked}
              />
            </div>
          ))}

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={unlocked}
            className={cn(
              'mt-2 font-bold py-4 rounded-full text-base transition',
              unlocked
                ? 'bg-amber-500 text-black cursor-default'
                : 'bg-amber-500 hover:bg-amber-400 text-black'
            )}
          >
            {unlocked ? '✓ Acceso confirmado' : config.cta_text}
          </button>
        </form>
      </motion.div>
    </div>
  )
}
