import { Funnel } from './types'
import facturaInvisibleFunnel from '@/data/factura-invisible'
import negocifyFunnel from '@/data/negocify'

const funnelRegistry: Record<string, Funnel> = {
  'diagnostico-cfdi': facturaInvisibleFunnel,
  'negocify': negocifyFunnel,
}

export function getFunnelBySlug(slug: string): Funnel | null {
  return funnelRegistry[slug] ?? null
}
