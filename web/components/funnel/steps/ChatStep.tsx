'use client'

import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Step, ChatStepConfig, ChatMessageType } from '@/lib/funnel/types'
import { useSession } from '@/lib/funnel/session'
import { cn } from '@/lib/funnel/utils'

interface Props {
  step: Step
  onComplete: () => void
}

type MsgWithId = ChatMessageType & { id: string }

export default function ChatStep({ step, onComplete }: Props) {
  const config = step.config as ChatStepConfig
  const { trackEvent, setCredentialsFromChat } = useSession()
  const [visibleCount, setVisibleCount] = useState(0)
  const [isTyping, setIsTyping] = useState(false)
  const [audioPlaying, setAudioPlaying] = useState<string | null>(null)
  const bottomRef = useRef<HTMLDivElement>(null)
  const timeouts = useRef<ReturnType<typeof setTimeout>[]>([])

  const messages = config.messages as MsgWithId[]

  useEffect(() => {
    let cumulativeDelay = 500

    messages.forEach((msg, idx) => {
      const typingDuration =
        msg.type === 'typing_indicator' ? msg.duration_ms : Math.min(msg.delay_ms, 1500)

      // Show typing indicator
      const t1 = setTimeout(() => {
        setIsTyping(true)
      }, cumulativeDelay)

      cumulativeDelay += typingDuration

      // Show message
      const delay = cumulativeDelay
      const t2 = setTimeout(() => {
        setIsTyping(false)
        setVisibleCount(idx + 1)

        if (msg.type === 'credentials') {
          setCredentialsFromChat(msg.fields)
        }
      }, delay)

      cumulativeDelay += (msg.type === 'typing_indicator' ? 0 : msg.delay_ms) + 300

      timeouts.current.push(t1, t2)
    })

    return () => timeouts.current.forEach(clearTimeout)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [visibleCount, isTyping])

  const allShown = visibleCount >= messages.length
  const lastNonTypingMsg = messages[visibleCount - 1]

  function handleAdvance() {
    trackEvent('chat_audio_completed', step.id)
    onComplete()
  }

  const avatarUrl = config.sender_avatar_url ?? '/avatars/default.png'

  return (
    <div
      className={cn(
        'w-full h-full flex flex-col',
        config.interface === 'whatsapp' ? 'bg-[#0a1014]' : 'bg-zinc-950'
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 bg-[#1f2c34] border-b border-white/5 shrink-0">
        <div className="w-10 h-10 rounded-full bg-zinc-600 overflow-hidden">
          <img src={avatarUrl} alt={config.sender_name} className="w-full h-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
        </div>
        <div>
          <p className="text-white font-semibold text-sm">{config.sender_name}</p>
          <p className="text-zinc-400 text-xs">en línea</p>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-2">
        <AnimatePresence>
          {messages.slice(0, visibleCount).map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="flex justify-start"
            >
              <MessageBubble msg={msg} onAudioPlay={(id) => {
                trackEvent('chat_audio_started', step.id, { msg_id: id })
                setAudioPlaying(id)
              }} />
            </motion.div>
          ))}

          {isTyping && (
            <motion.div
              key="typing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex justify-start"
            >
              <div className="bg-[#1f2c34] rounded-2xl rounded-tl-sm px-4 py-3">
                <TypingDots />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={bottomRef} />
      </div>

      {/* Advance button */}
      {allShown && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="px-4 pb-6 pt-2 shrink-0"
        >
          <button
            onClick={handleAdvance}
            className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold py-4 rounded-full text-base transition"
          >
            {config.advance_mode === 'manual' ? 'Continuar →' : 'Continuar →'}
          </button>
        </motion.div>
      )}
    </div>
  )
}

function MessageBubble({ msg, onAudioPlay }: { msg: MsgWithId; onAudioPlay: (id: string) => void }) {
  const base = 'max-w-[85%] rounded-2xl rounded-tl-sm px-4 py-3 bg-[#1f2c34] text-white text-sm leading-relaxed'

  if (msg.type === 'text') {
    return <div className={base}>{msg.text}</div>
  }

  if (msg.type === 'audio') {
    return (
      <div className={cn(base, 'flex items-center gap-3 py-2 pr-5')}>
        <div className="w-8 h-8 rounded-full bg-amber-500 flex items-center justify-center shrink-0">
          <svg className="w-4 h-4 text-black" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
            <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
          </svg>
        </div>
        <div className="flex-1">
          {msg.src_url ? (
            <audio
              controls
              src={msg.src_url}
              className="w-full h-8"
              onPlay={() => onAudioPlay(msg.id)}
            />
          ) : (
            <p className="text-zinc-400 text-xs italic">{msg.transcript}</p>
          )}
        </div>
      </div>
    )
  }

  if (msg.type === 'credentials') {
    return (
      <div className={cn(base, 'bg-zinc-800 font-mono text-xs space-y-1')}>
        <p className="text-amber-400 font-semibold mb-2">{msg.label}</p>
        {Object.entries(msg.fields).map(([k, v]) => (
          <div key={k} className="flex gap-2">
            <span className="text-zinc-400">{k}:</span>
            <span className="text-white">{v}</span>
          </div>
        ))}
      </div>
    )
  }

  if (msg.type === 'image') {
    return (
      <div className={cn(base, 'p-1')}>
        {msg.src_url && (
          <img src={msg.src_url} alt={msg.caption} className="rounded-xl w-full" />
        )}
        {msg.caption && <p className="px-2 pt-2 text-xs text-zinc-300">{msg.caption}</p>}
      </div>
    )
  }

  return null
}

function TypingDots() {
  return (
    <div className="flex gap-1 items-center h-4">
      {[0, 1, 2].map((i) => (
        <motion.div
          key={i}
          className="w-2 h-2 rounded-full bg-zinc-400"
          animate={{ y: [0, -4, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  )
}
