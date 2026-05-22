import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { Transition, ConditionalTransition } from './types'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function resolveTransition(
  transition: Transition,
  answer?: string
): string | null {
  if ('next' in transition) return transition.next
  const cond = transition as ConditionalTransition
  if (answer) {
    const match = cond.conditions.find((c) => c.when === answer)
    if (match) return match.next
  }
  return cond.default
}

export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m > 0 ? `${m}m ${s}s` : `${s}s`
}
