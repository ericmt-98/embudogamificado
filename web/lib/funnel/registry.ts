import { Funnel } from './types'
import facturaInvisibleFunnel from '@/data/factura-invisible'

const funnelRegistry: Record<string, Funnel> = {
  'diagnostico-cfdi': facturaInvisibleFunnel,
}

export function getFunnelBySlug(slug: string): Funnel | null {
  return funnelRegistry[slug] ?? null
}
