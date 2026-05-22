'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Step, QuizStepConfig } from '@/lib/funnel/types'
import { useSession } from '@/lib/funnel/session'
import { cn } from '@/lib/funnel/utils'

interface Props {
  step: Step
  onComplete: (answerId: string) => void
}

type Phase = 'question' | 'interrupt' | 'diagnosis'

export default function QuizStep({ step, onComplete }: Props) {
  const config = step.config as QuizStepConfig
  const { trackEvent, setQuizAnswer } = useSession()
  const [selected, setSelected] = useState<string | null>(null)
  const [phase, setPhase] = useState<Phase>('question')

  trackEvent('quiz_started', step.id)

  function handleSelect(optionId: string) {
    if (selected) return
    setSelected(optionId)
    setQuizAnswer(step.id, optionId)
    trackEvent('quiz_answered', step.id, { answer: optionId })

    if (config.show_pattern_interrupt && config.pattern_interrupt) {
      setPhase('interrupt')
    } else if (config.diagnosis) {
      setPhase('diagnosis')
    } else {
      trackEvent('quiz_completed', step.id)
      onComplete(optionId)
    }
  }

  function handleInterruptDone() {
    if (config.diagnosis && selected) {
      setPhase('diagnosis')
    } else {
      trackEvent('quiz_completed', step.id)
      onComplete(selected!)
    }
  }

  function handleDiagnosisDone() {
    trackEvent('quiz_completed', step.id)
    trackEvent('diagnosis_shown', step.id)
    onComplete(selected!)
  }

  return (
    <div className="w-full h-full flex flex-col items-center justify-center px-6 py-12 bg-zinc-950">
      <AnimatePresence mode="wait">
        {phase === 'question' && (
          <motion.div
            key="question"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="w-full max-w-lg flex flex-col gap-6"
          >
            <h2 className="text-2xl font-bold text-white text-center leading-snug">
              {config.question}
            </h2>
            <div className="flex flex-col gap-3">
              {config.options.map((opt) => (
                <button
                  key={opt.id}
                  onClick={() => handleSelect(opt.id)}
                  className={cn(
                    'w-full text-left px-5 py-4 rounded-xl border text-base transition-all duration-200',
                    selected === opt.id
                      ? 'bg-amber-500 border-amber-500 text-black font-semibold'
                      : selected
                      ? 'bg-zinc-900 border-zinc-700 text-zinc-400 cursor-default'
                      : 'bg-zinc-900 border-zinc-700 text-white hover:border-amber-500 hover:bg-zinc-800'
                  )}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {phase === 'interrupt' && config.pattern_interrupt && (
          <motion.div
            key="interrupt"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="w-full max-w-lg flex flex-col items-center gap-6 text-center"
          >
            {config.pattern_interrupt.type === 'text_reveal' && (
              <p className="text-xl text-white font-medium">
                {config.pattern_interrupt.audio_after?.text}
              </p>
            )}
            {config.pattern_interrupt.audio_after?.src_url && (
              <audio autoPlay src={config.pattern_interrupt.audio_after.src_url} />
            )}
            {!config.pattern_interrupt.audio_after && (
              <p className="text-zinc-400 text-sm">Continúa para ver el siguiente paso.</p>
            )}
            <button
              onClick={handleInterruptDone}
              className="mt-4 bg-amber-500 hover:bg-amber-400 text-black font-bold px-8 py-3 rounded-full text-base transition"
            >
              Continuar
            </button>
          </motion.div>
        )}

        {phase === 'diagnosis' && selected && config.diagnosis && (
          <motion.div
            key="diagnosis"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="w-full max-w-lg flex flex-col gap-6"
          >
            <div className="bg-zinc-900 border border-amber-500/30 rounded-2xl p-6">
              <p className="text-amber-400 text-sm font-medium uppercase tracking-wider mb-3">
                Tu diagnóstico preliminar
              </p>
              <p className="text-white text-lg leading-relaxed">
                {config.diagnosis[selected] ?? config.diagnosis['default']}
              </p>
            </div>
            <button
              onClick={handleDiagnosisDone}
              className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-8 py-4 rounded-full text-base transition"
            >
              Ver el siguiente paso →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
