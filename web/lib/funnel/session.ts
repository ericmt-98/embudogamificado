import { create } from 'zustand'
import { LeadData, FunnelEvent, FunnelEventType } from './types'

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

interface SessionState {
  sessionId: string
  funnelId: string
  currentStepId: string
  startedAt: number
  leadData: LeadData
  quizAnswers: Record<string, string>
  events: FunnelEvent[]
  credentialsFromChat: Record<string, string>

  setCurrentStep: (stepId: string) => void
  setLeadData: (data: Partial<LeadData>) => void
  setQuizAnswer: (stepId: string, answerId: string) => void
  setCredentialsFromChat: (creds: Record<string, string>) => void
  trackEvent: (type: FunnelEventType, stepId: string, data?: Record<string, unknown>) => void
  getTimeSpentSeconds: () => number
}

export const useSession = create<SessionState>((set, get) => ({
  sessionId: generateId(),
  funnelId: '',
  currentStepId: '',
  startedAt: Date.now(),
  leadData: {},
  quizAnswers: {},
  events: [],
  credentialsFromChat: {},

  setCurrentStep: (stepId) => set({ currentStepId: stepId }),

  setLeadData: (data) =>
    set((s) => ({ leadData: { ...s.leadData, ...data } })),

  setQuizAnswer: (stepId, answerId) =>
    set((s) => ({ quizAnswers: { ...s.quizAnswers, [stepId]: answerId } })),

  setCredentialsFromChat: (creds) => set({ credentialsFromChat: creds }),

  trackEvent: (type, stepId, data) => {
    const { sessionId, funnelId, events } = get()
    const event: FunnelEvent = {
      type,
      funnel_id: funnelId,
      session_id: sessionId,
      step_id: stepId,
      data,
      timestamp: Date.now(),
    }
    set({ events: [...events, event] })
    // Console log in dev; replace with API call when backend is ready
    if (process.env.NODE_ENV === 'development') {
      console.log('[funnel:event]', type, stepId, data ?? '')
    }
  },

  getTimeSpentSeconds: () => Math.floor((Date.now() - get().startedAt) / 1000),
}))
