'use client'

import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Funnel, Step } from '@/lib/funnel/types'
import { useSession } from '@/lib/funnel/session'
import { resolveTransition } from '@/lib/funnel/utils'
import VideoStep from './steps/VideoStep'
import QuizStep from './steps/QuizStep'
import ChatStep from './steps/ChatStep'
import FeedStep from './steps/FeedStep'
import AuthGateStep from './steps/AuthGateStep'
import OfferStep from './steps/OfferStep'
import RedirectStep from './steps/RedirectStep'

interface Props {
  funnel: Funnel
}

export default function FunnelRunner({ funnel }: Props) {
  const { setCurrentStep, trackEvent, quizAnswers } = useSession()
  const [currentStepId, setStep] = useState(funnel.entry_step_id)
  const [direction, setDirection] = useState(1)

  const currentStep = funnel.steps.find((s) => s.id === currentStepId)

  useEffect(() => {
    trackEvent('funnel_started', funnel.entry_step_id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    setCurrentStep(currentStepId)
    trackEvent('step_viewed', currentStepId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStepId])

  function advance(stepId: string, answerId?: string) {
    const step = funnel.steps.find((s) => s.id === stepId)
    if (!step) return
    trackEvent('step_completed', stepId)
    const nextId = resolveTransition(step.on_complete, answerId)
    if (!nextId) return
    setDirection(1)
    setStep(nextId)
  }

  if (!currentStep) return null

  const variants = {
    enter: (d: number) => ({ opacity: 0, x: d > 0 ? 40 : -40 }),
    center: { opacity: 1, x: 0 },
    exit: (d: number) => ({ opacity: 0, x: d > 0 ? -40 : 40 }),
  }

  return (
    <div className="relative w-full h-dvh overflow-hidden bg-zinc-950 text-white">
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={currentStepId}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <StepRenderer
            step={currentStep}
            funnel={funnel}
            onComplete={(answerId) => advance(currentStep.id, answerId)}
          />
        </motion.div>
      </AnimatePresence>
    </div>
  )
}

interface StepRendererProps {
  step: Step
  funnel: Funnel
  onComplete: (answerId?: string) => void
}

function StepRenderer({ step, funnel, onComplete }: StepRendererProps) {
  switch (step.type) {
    case 'video':
      return <VideoStep step={step} onComplete={onComplete} />
    case 'quiz':
      return <QuizStep step={step} onComplete={onComplete} />
    case 'chat':
      return <ChatStep step={step} onComplete={onComplete} />
    case 'feed':
      return <FeedStep step={step} onComplete={onComplete} />
    case 'auth_gate':
      return <AuthGateStep step={step} onComplete={onComplete} />
    case 'offer':
      return <OfferStep step={step} onComplete={onComplete} />
    case 'redirect':
      return <RedirectStep step={step} onComplete={onComplete} />
    default:
      return null
  }
}
