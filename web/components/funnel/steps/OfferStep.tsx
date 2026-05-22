'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Step, OfferStepConfig } from '@/lib/funnel/types'
import { useSession } from '@/lib/funnel/session'
import { formatTime, cn } from '@/lib/funnel/utils'
import { CheckCircle, Clock, Shield, ChevronDown, ChevronUp } from 'lucide-react'

interface Props {
  step: Step
  onComplete: () => void
}

export default function OfferStep({ step, onComplete }: Props) {
  const config = step.config as OfferStepConfig
  const { trackEvent, getTimeSpentSeconds } = useSession()
  const [timeLeft, setTimeLeft] = useState<number | null>(null)
  const [openFaq, setOpenFaq] = useState<number | null>(null)

  useEffect(() => {
    trackEvent('offer_viewed', step.id)

    if (config.urgency?.type === 'deadline' && config.urgency.deadline) {
      const deadline = new Date(config.urgency.deadline).getTime()
      const update = () => {
        const remaining = Math.max(0, Math.floor((deadline - Date.now()) / 1000))
        setTimeLeft(remaining)
      }
      update()
      const interval = setInterval(update, 1000)
      return () => clearInterval(interval)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  function handleCta() {
    trackEvent('diagnostic_cta_clicked', step.id)

    if (config.cta_type === 'external' || config.cta_type === 'calendly') {
      window.open(config.cta_url, '_blank')
      onComplete()
    } else if (config.cta_type === 'whatsapp') {
      window.open(config.cta_url, '_blank')
      onComplete()
    } else {
      onComplete()
    }
  }

  const timeSpent = getTimeSpentSeconds()

  return (
    <div className="w-full h-full overflow-y-auto bg-zinc-950">
      <div className="max-w-lg mx-auto px-6 py-12 flex flex-col gap-8">
        {/* Time spent badge */}
        {config.show_time_spent && timeSpent > 60 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-2 text-zinc-400 text-sm"
          >
            <Clock className="w-4 h-4" />
            <span>Llevas {formatTime(timeSpent)} en esta experiencia</span>
          </motion.div>
        )}

        {/* Headline */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-white leading-tight">{config.headline}</h1>
          {config.subheadline && (
            <p className="mt-3 text-zinc-300 text-lg">{config.subheadline}</p>
          )}
        </motion.div>

        {/* Body */}
        {config.body_html && (
          <div
            className="text-zinc-300 text-sm leading-relaxed"
            dangerouslySetInnerHTML={{ __html: config.body_html }}
          />
        )}

        {/* Benefits */}
        <div className="flex flex-col gap-3">
          {config.benefits.map((b, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.07 }}
              className="flex items-start gap-3"
            >
              <CheckCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <span className="text-white text-sm">{b}</span>
            </motion.div>
          ))}
        </div>

        {/* Diagnostic items (no-price variant) */}
        {config.diagnostic_items && config.diagnostic_items.length > 0 && (
          <div className="bg-zinc-900 rounded-2xl p-5 border border-zinc-800">
            <p className="text-amber-400 text-sm font-semibold mb-3">Tu diagnóstico incluye:</p>
            <div className="flex flex-col gap-2">
              {config.diagnostic_items.map((item, i) => (
                <div key={i} className="flex items-center gap-2 text-zinc-300 text-sm">
                  <span className="text-amber-500">→</span>
                  {item}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Urgency */}
        {config.urgency && config.urgency.type !== 'none' && (
          <div className="bg-amber-500/10 border border-amber-500/30 rounded-2xl p-4 text-center">
            <p className="text-amber-400 text-sm font-medium">{config.urgency.label}</p>
            {config.urgency.type === 'deadline' && timeLeft !== null && (
              <p className="text-white font-bold text-2xl mt-1 font-mono">
                {formatCountdown(timeLeft)}
              </p>
            )}
            {config.urgency.type === 'units' && (
              <p className="text-white font-bold text-xl mt-1">
                {config.urgency.units_remaining} lugares disponibles
              </p>
            )}
          </div>
        )}

        {/* Price (only if show_price) */}
        {config.show_price && (
          <div className="text-center">
            {config.pricing.original && (
              <p className="text-zinc-500 line-through text-lg">
                {config.pricing.currency} ${config.pricing.original.toLocaleString()}
              </p>
            )}
            <p className="text-white text-4xl font-bold">
              {config.pricing.currency} ${config.pricing.current.toLocaleString()}
            </p>
            {config.pricing.period && (
              <p className="text-zinc-400 text-sm mt-1">{config.pricing.period}</p>
            )}
          </div>
        )}

        {/* CTA */}
        <button
          onClick={handleCta}
          className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-5 rounded-full text-lg transition shadow-lg shadow-amber-500/20"
        >
          {config.cta_text}
        </button>

        {/* Guarantee */}
        {config.guarantee && (
          <div className="flex items-center gap-3 justify-center text-zinc-400 text-sm">
            <Shield className="w-5 h-5 text-zinc-500" />
            <span>{config.guarantee.text}</span>
          </div>
        )}

        {/* Social proof */}
        {config.social_proof && config.social_proof.length > 0 && (
          <div className="flex flex-col gap-4">
            <p className="text-zinc-400 text-xs uppercase tracking-wider">Lo que dicen</p>
            {config.social_proof.map((sp, i) => (
              <div key={i} className="bg-zinc-900 rounded-2xl p-4 border border-zinc-800">
                <p className="text-zinc-300 text-sm italic leading-relaxed">"{sp.text}"</p>
                <p className="text-zinc-500 text-xs mt-2">— {sp.name}</p>
              </div>
            ))}
          </div>
        )}

        {/* FAQ */}
        {config.faq && config.faq.length > 0 && (
          <div className="flex flex-col gap-2">
            <p className="text-zinc-400 text-xs uppercase tracking-wider">Preguntas frecuentes</p>
            {config.faq.map((item, i) => (
              <div key={i} className="border border-zinc-800 rounded-xl overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between px-4 py-3 text-left text-white text-sm font-medium"
                >
                  {item.question}
                  {openFaq === i ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
                </button>
                {openFaq === i && (
                  <div className="px-4 pb-4 text-zinc-400 text-sm leading-relaxed">
                    {item.answer}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function formatCountdown(seconds: number): string {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':')
}
