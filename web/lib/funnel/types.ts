export type StepType =
  | 'video'
  | 'quiz'
  | 'chat'
  | 'feed'
  | 'auth_gate'
  | 'offer'
  | 'redirect'

// Transitions
export type SimpleTransition = { next: string | null }
export type ConditionalTransition = {
  conditions: Array<{ when: string; next: string }>
  default: string
}
export type Transition = SimpleTransition | ConditionalTransition

// Step configs
export interface VideoStepConfig {
  content_id: string
  autoplay: boolean
  muted: boolean
  show_controls: boolean
  skip_after_seconds: number | null
  transition: 'automatic' | 'manual'
  overlay_cta?: { text: string; appears_at: number }
  // Dev: direct URL while we don't have content library
  src_url?: string
  poster_url?: string
}

export interface QuizOption {
  id: string
  text: string
}

export interface PatternInterrupt {
  type: 'video_break' | 'text_reveal' | 'animation'
  content_id?: string
  src_url?: string
  delay_ms?: number
  audio_after?: { content_id: string; src_url?: string; text: string }
}

export interface QuizStepConfig {
  question: string
  options: QuizOption[]
  show_pattern_interrupt: boolean
  pattern_interrupt?: PatternInterrupt
  next_button_text?: string
  // Diagnosis shown after answering
  diagnosis?: Record<string, string> // option_id -> diagnosis text
}

export type ChatMessageType =
  | { type: 'text'; text: string; delay_ms: number }
  | { type: 'audio'; content_id: string; src_url?: string; transcript: string; delay_ms: number }
  | { type: 'image'; content_id: string; src_url?: string; caption?: string; delay_ms: number }
  | { type: 'credentials'; label: string; fields: Record<string, string>; delay_ms: number }
  | { type: 'typing_indicator'; duration_ms: number }

export interface ChatStepConfig {
  interface: 'whatsapp' | 'messenger' | 'sms' | 'telegram'
  sender_name: string
  sender_avatar: string
  sender_avatar_url?: string
  messages: Array<ChatMessageType & { id: string }>
  advance_mode: 'automatic' | 'manual' | 'after_last_message'
}

export interface FeedPost {
  id: string
  content_id: string
  src_url?: string
  poster_url?: string
  likes: string
  comments: number
  shares?: number
  caption: string
  username?: string
  user_avatar?: string
  user_avatar_url?: string
}

export interface FeedStepConfig {
  interface: 'tiktok' | 'reels' | 'youtube_shorts'
  posts: FeedPost[]
  swipe_to_advance: boolean
  advance_after_posts: number
  show_ui_chrome: boolean
}

export interface AuthGateField {
  name: string
  label: string
  type: 'text' | 'password' | 'email' | 'tel'
  prefilled_value?: string
  placeholder?: string
}

export interface AuthGateStepConfig {
  headline: string
  subheadline?: string
  prefill_from_chat: boolean
  fields: AuthGateField[]
  cta_text: string
  transition_animation: 'unlock' | 'fade' | 'slide' | 'glitch'
  capture_lead: boolean
}

export interface PricingOption {
  id: string
  name: string
  original?: number
  current: number
  currency: string
  period?: string
  is_highlighted?: boolean
  cta_url: string
}

export interface SocialProof {
  name: string
  text: string
  avatar?: string
}

export interface FAQ {
  question: string
  answer: string
}

export interface OfferStepConfig {
  show_time_spent: boolean
  headline: string
  subheadline?: string
  body_html?: string
  pricing: {
    original?: number
    current: number
    currency: string
    period?: string
  }
  urgency?: {
    type: 'deadline' | 'units' | 'none'
    deadline?: string
    units_remaining?: number
    label: string
  }
  benefits: string[]
  cta_text: string
  cta_url: string
  cta_type: 'external' | 'stripe_checkout' | 'calendly' | 'whatsapp'
  social_proof?: SocialProof[]
  guarantee?: { days: number; text: string }
  faq?: FAQ[]
  // No-price variant
  show_price: boolean
  diagnostic_items?: string[]
}

export interface RedirectStepConfig {
  url: string
  delay_ms: number
  open_in: 'same_tab' | 'new_tab'
}

export type StepConfig =
  | VideoStepConfig
  | QuizStepConfig
  | ChatStepConfig
  | FeedStepConfig
  | AuthGateStepConfig
  | OfferStepConfig
  | RedirectStepConfig

export interface BaseStep {
  id: string
  type: StepType
  on_complete: Transition
}

export type Step = BaseStep & { config: StepConfig }

export interface FunnelSettings {
  theme: {
    primary_color: string
    font_family: string
    background: 'dark' | 'light' | 'custom'
    custom_css?: string
  }
  tracking: {
    ga_id?: string
    pixel_id?: string
    gtm_id?: string
  }
  lead_capture: {
    required_fields: ('email' | 'phone' | 'name')[]
    trigger_step_id: string
  }
  completion: {
    redirect_url?: string
    show_offer: boolean
  }
}

export interface Funnel {
  id: string
  org_id: string
  slug: string
  name: string
  description?: string
  steps: Step[]
  entry_step_id: string
  version: number
  published: boolean
  settings: FunnelSettings
}

// Lead data
export interface LeadData {
  name?: string
  email?: string
  whatsapp?: string
  despacho_name?: string
  active_clients_range?: 'less_20' | '20_100' | 'more_100'
  advisors_range?: '1' | '2_5' | 'more_5'
  current_cfdi_flow?: 'manual_email_whatsapp' | 'rules_folders_manual_review' | 'system_without_full_traceability'
  reply_tracking?: 'advisor_inbox' | 'multiple_threads' | 'centralized_mailbox'
  primary_pain?: 'wrong_or_lost_invoices' | 'audit_evidence' | 'scaling_operations'
  handles_multiple_sociedades?: boolean
  notes?: string
  [key: string]: unknown
}

// Analytics events
export type FunnelEventType =
  | 'funnel_started'
  | 'intro_video_10s'
  | 'intro_video_completed'
  | 'quiz_started'
  | 'quiz_answered'
  | 'quiz_completed'
  | 'diagnosis_shown'
  | 'chat_audio_started'
  | 'chat_audio_completed'
  | 'lead_form_started'
  | 'lead_form_completed'
  | 'feed_video_viewed'
  | 'offer_viewed'
  | 'diagnostic_cta_clicked'
  | 'redirect_completed'
  | 'step_viewed'
  | 'step_completed'

export interface FunnelEvent {
  type: FunnelEventType
  funnel_id: string
  session_id: string
  step_id: string
  data?: Record<string, unknown>
  timestamp: number
}
