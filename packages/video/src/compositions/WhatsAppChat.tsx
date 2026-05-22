import { AbsoluteFill, useCurrentFrame, interpolate, Sequence } from 'remotion'
import { z } from 'zod'

export const whatsappChatSchema = z.object({
  messages: z.array(z.object({
    from: z.enum(['agent', 'user']),
    text: z.string(),
  })),
  productName: z.string(),
})

type Props = z.infer<typeof whatsappChatSchema>

const FRAMES_PER_MESSAGE = 90

const Bubble: React.FC<{ msg: Props['messages'][0]; frame: number; startFrame: number }> = ({
  msg, frame, startFrame,
}) => {
  const isAgent = msg.from === 'agent'
  const opacity = interpolate(frame, [startFrame, startFrame + 15], [0, 1], { extrapolateRight: 'clamp' })
  const y = interpolate(frame, [startFrame, startFrame + 15], [20, 0], { extrapolateRight: 'clamp' })

  return (
    <div style={{
      display: 'flex',
      justifyContent: isAgent ? 'flex-start' : 'flex-end',
      marginBottom: 16,
      opacity,
      transform: `translateY(${y}px)`,
    }}>
      <div style={{
        maxWidth: '75%',
        background: isAgent ? '#fff' : '#dcf8c6',
        borderRadius: isAgent ? '4px 18px 18px 18px' : '18px 4px 18px 18px',
        padding: '14px 18px',
        boxShadow: '0 1px 2px rgba(0,0,0,0.15)',
        fontSize: 28,
        color: '#111',
        lineHeight: 1.4,
      }}>
        {msg.text}
      </div>
    </div>
  )
}

export const WhatsAppChatVideo: React.FC<Props> = ({ messages }) => {
  const frame = useCurrentFrame()

  const visibleMessages = messages.filter((_, i) => frame >= i * FRAMES_PER_MESSAGE)

  return (
    <AbsoluteFill style={{
      background: '#e5ddd5',
      backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23000000\' fill-opacity=\'0.03\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
      fontFamily: 'system-ui, sans-serif',
    }}>
      {/* WhatsApp header */}
      <div style={{
        background: '#075e54',
        padding: '20px 24px',
        display: 'flex', alignItems: 'center', gap: 16,
      }}>
        <div style={{
          width: 60, height: 60, borderRadius: '50%',
          background: '#25d366', display: 'flex', alignItems: 'center',
          justifyContent: 'center', color: '#fff', fontSize: 28, fontWeight: 700,
        }}>
          FI
        </div>
        <div>
          <div style={{ color: '#fff', fontSize: 28, fontWeight: 600 }}>Factura Invisible</div>
          <div style={{ color: '#b2dfdb', fontSize: 22 }}>en línea</div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ padding: '24px 20px', flex: 1, overflow: 'hidden' }}>
        {visibleMessages.map((msg, i) => (
          <Bubble key={i} msg={msg} frame={frame} startFrame={i * FRAMES_PER_MESSAGE} />
        ))}
      </div>
    </AbsoluteFill>
  )
}
