import {
  AbsoluteFill,
  useCurrentFrame,
  useVideoConfig,
  interpolate,
  spring,
} from 'remotion'
import { z } from 'zod'

export const productDemoSchema = z.object({
  productName: z.string(),
  headline: z.string(),
  bulletPoints: z.array(z.string()),
  accentColor: z.string().default('#10b981'),
  logoUrl: z.string().optional(),
})

type Props = z.infer<typeof productDemoSchema>

export const ProductDemoVideo: React.FC<Props> = ({
  productName,
  headline,
  bulletPoints,
  accentColor,
}) => {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()

  const titleOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateRight: 'clamp' })
  const titleY = interpolate(frame, [0, 20], [40, 0], { extrapolateRight: 'clamp' })

  return (
    <AbsoluteFill style={{ background: '#0f172a', fontFamily: 'system-ui, sans-serif' }}>
      {/* Accent bar top */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 8,
        background: accentColor,
      }} />

      {/* Product name */}
      <div style={{
        position: 'absolute', top: 80, left: 60, right: 60,
        opacity: titleOpacity, transform: `translateY(${titleY}px)`,
        color: accentColor, fontSize: 28, fontWeight: 700, letterSpacing: 2,
        textTransform: 'uppercase',
      }}>
        {productName}
      </div>

      {/* Headline */}
      <div style={{
        position: 'absolute', top: 140, left: 60, right: 60,
        opacity: interpolate(frame, [10, 35], [0, 1], { extrapolateRight: 'clamp' }),
        transform: `translateY(${interpolate(frame, [10, 35], [30, 0], { extrapolateRight: 'clamp' })}px)`,
        color: '#f8fafc', fontSize: 52, fontWeight: 800, lineHeight: 1.2,
      }}>
        {headline}
      </div>

      {/* Bullet points */}
      {bulletPoints.map((point, i) => {
        const delay = 40 + i * 20
        const opacity = interpolate(frame, [delay, delay + 15], [0, 1], { extrapolateRight: 'clamp' })
        const x = interpolate(frame, [delay, delay + 15], [-30, 0], { extrapolateRight: 'clamp' })
        return (
          <div key={i} style={{
            position: 'absolute',
            top: 420 + i * 100,
            left: 60, right: 60,
            opacity,
            transform: `translateX(${x}px)`,
            display: 'flex', alignItems: 'center', gap: 20,
          }}>
            <div style={{
              width: 12, height: 12, borderRadius: '50%', background: accentColor, flexShrink: 0,
            }} />
            <span style={{ color: '#e2e8f0', fontSize: 36, fontWeight: 500 }}>
              {point}
            </span>
          </div>
        )
      })}

      {/* CTA */}
      <div style={{
        position: 'absolute', bottom: 120, left: 60, right: 60,
        opacity: interpolate(frame, [100, 120], [0, 1], { extrapolateRight: 'clamp' }),
        background: accentColor, borderRadius: 16, padding: '32px 48px',
        textAlign: 'center', color: '#fff', fontSize: 40, fontWeight: 700,
      }}>
        Ver diagnóstico gratuito
      </div>
    </AbsoluteFill>
  )
}
