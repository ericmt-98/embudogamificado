import { notFound } from 'next/navigation'
import { getFunnelBySlug } from '@/lib/funnel/registry'
import FunnelRunner from '@/components/funnel/FunnelRunner'
import type { Metadata } from 'next'

interface Props {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const funnel = getFunnelBySlug(slug)
  return {
    title: funnel?.name ?? 'Diagnóstico',
    description: funnel?.description,
  }
}

export default async function FunnelPage({ params }: Props) {
  const { slug } = await params
  const funnel = getFunnelBySlug(slug)

  if (!funnel || !funnel.published) notFound()

  return <FunnelRunner funnel={funnel} />
}
