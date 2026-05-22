'use client'

import { useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Step, FeedStepConfig, FeedPost } from '@/lib/funnel/types'
import { useSession } from '@/lib/funnel/session'
import { cn } from '@/lib/funnel/utils'
import { Heart, MessageCircle, Share2, Bookmark } from 'lucide-react'

interface Props {
  step: Step
  onComplete: () => void
}

export default function FeedStep({ step, onComplete }: Props) {
  const config = step.config as FeedStepConfig
  const { trackEvent } = useSession()
  const [currentIdx, setCurrentIdx] = useState(0)
  const [viewedCount, setViewedCount] = useState(0)
  const [direction, setDirection] = useState(0)
  const touchStart = useRef<number | null>(null)

  const currentPost = config.posts[currentIdx]
  const canAdvanceFunnel = viewedCount + 1 >= config.advance_after_posts

  function markViewed() {
    const newViewed = Math.max(viewedCount, currentIdx + 1)
    setViewedCount(newViewed)
    trackEvent('feed_video_viewed', step.id, { post_id: currentPost.id, idx: currentIdx })
  }

  function goNext() {
    if (currentIdx < config.posts.length - 1) {
      setDirection(-1)
      setCurrentIdx(currentIdx + 1)
      markViewed()
    }
  }

  function goPrev() {
    if (currentIdx > 0) {
      setDirection(1)
      setCurrentIdx(currentIdx - 1)
    }
  }

  function handleTouchStart(e: React.TouchEvent) {
    touchStart.current = e.touches[0].clientY
  }

  function handleTouchEnd(e: React.TouchEvent) {
    if (touchStart.current === null) return
    const diff = touchStart.current - e.changedTouches[0].clientY
    if (diff > 50) goNext()
    else if (diff < -50) goPrev()
    touchStart.current = null
  }

  const variants = {
    enter: (d: number) => ({ y: d < 0 ? '100%' : '-100%', opacity: 0 }),
    center: { y: 0, opacity: 1 },
    exit: (d: number) => ({ y: d < 0 ? '-100%' : '100%', opacity: 0 }),
  }

  return (
    <div
      className="relative w-full h-full overflow-hidden bg-black"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <AnimatePresence custom={direction} mode="wait">
        <motion.div
          key={currentPost.id}
          custom={direction}
          variants={variants}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: 0.3, ease: 'easeInOut' }}
          className="absolute inset-0"
        >
          <PostView
            post={currentPost}
            stepId={step.id}
            onVideoStart={markViewed}
          />
        </motion.div>
      </AnimatePresence>

      {/* TikTok-style right sidebar */}
      {config.show_ui_chrome && (
        <div className="absolute right-3 bottom-32 flex flex-col gap-5 items-center z-20">
          <SideAction icon={<Heart className="w-7 h-7" />} label={currentPost.likes} />
          <SideAction icon={<MessageCircle className="w-7 h-7" />} label={String(currentPost.comments)} />
          <SideAction icon={<Share2 className="w-7 h-7" />} label="Compartir" />
          <SideAction icon={<Bookmark className="w-7 h-7" />} label="Guardar" />
        </div>
      )}

      {/* Progress dots */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 flex gap-1 z-20">
        {config.posts.map((_, i) => (
          <div
            key={i}
            className={cn(
              'h-1 rounded-full transition-all duration-300',
              i === currentIdx ? 'bg-white w-6' : 'bg-white/30 w-3'
            )}
          />
        ))}
      </div>

      {/* Scroll hint */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 z-20">
        {canAdvanceFunnel ? (
          <button
            onClick={onComplete}
            className="bg-amber-500 hover:bg-amber-400 text-black font-bold px-8 py-3 rounded-full text-base transition shadow-lg"
          >
            Continuar →
          </button>
        ) : (
          currentIdx < config.posts.length - 1 && (
            <button
              onClick={goNext}
              className="text-white/60 text-xs flex flex-col items-center gap-1"
            >
              <span>Desliza para ver más</span>
              <motion.div animate={{ y: [0, 4, 0] }} transition={{ repeat: Infinity, duration: 1 }}>
                ↓
              </motion.div>
            </button>
          )
        )}
      </div>
    </div>
  )
}

function PostView({ post, stepId, onVideoStart }: { post: FeedPost; stepId: string; onVideoStart: () => void }) {
  const hasVideo = !!post.src_url

  return (
    <div className="relative w-full h-full">
      {hasVideo ? (
        <video
          src={post.src_url}
          poster={post.poster_url}
          autoPlay
          loop
          muted
          playsInline
          className="w-full h-full object-cover"
          onPlay={onVideoStart}
        />
      ) : (
        <div className="w-full h-full bg-gradient-to-b from-zinc-900 to-zinc-950 flex items-center justify-center">
          <div className="text-center text-zinc-400 p-8">
            <div className="w-16 h-16 rounded-full bg-zinc-800 mx-auto mb-4 flex items-center justify-center">
              <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                <path d="M8 5v14l11-7z" />
              </svg>
            </div>
            <p className="text-sm">Video en producción</p>
          </div>
        </div>
      )}

      {/* Caption overlay */}
      <div className="absolute bottom-20 left-4 right-16 z-10">
        {post.username && (
          <p className="text-white font-bold text-sm mb-1">@{post.username}</p>
        )}
        <p className="text-white text-sm leading-relaxed drop-shadow">{post.caption}</p>
      </div>

      {/* Dark gradient at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-48 bg-gradient-to-t from-black/80 to-transparent pointer-events-none" />
    </div>
  )
}

function SideAction({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <button className="text-white">{icon}</button>
      <span className="text-white text-xs">{label}</span>
    </div>
  )
}
