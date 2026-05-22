# Plataforma de Embudos Gamificados — Especificación Técnica

> Documento de referencia para revisión de arquitectura, diseño de sistema y planificación de desarrollo.
> Preparado para: Codex / Claude Code
> Fecha: Mayo 2026

---

## 1. Visión del Producto

### 1.1 Qué es

Una plataforma SaaS multi-tenant para crear, publicar y optimizar **embudos de ventas gamificados** — experiencias de conversión que combinan mecánicas de videojuego (interrupciones de patrón, simulaciones de UI, progresión narrativa) con principios de neurociencia aplicada a ventas.

El producto tiene dos dimensiones simultáneas:

1. **Uso propio** — tres productos del equipo fundador se lanzan sobre la plataforma como primeros tenants:
   - Despachos Contables (software de gestión de facturas CFDI para México)
   - Mote Labs (consultoría técnica: IA, blockchain, backend, MVPs)
   - Micopay (protocolo de micropagos cross-chain sobre Stellar/Soroban)

2. **SaaS externo** — la plataforma se comercializa a otros negocios que quieran crear sus propios embudos gamificados sin saber programar, copy ni edición de video.

### 1.2 El problema que resuelve

El cerebro humano clasifica el contenido en milisegundos. Una landing page tradicional, un VSL, un quiz de diagnóstico — el lead los reconoce antes de terminar de leerlos y los descarta. El mercado está saturado de los mismos patrones: contador regresivo falso, bonus apilados, testimonios dudosos.

Los embudos gamificados resuelven esto con **interrupción de patrón**: el lead no puede clasificar lo que está viendo porque cambia de formato, de canal y de expectativa en cada paso. La atención se sostiene porque el cerebro no puede predecir qué viene después.

### 1.3 Diferenciación técnica

- El embudo no es una página — es una **máquina de estados** que orquesta múltiples tipos de experiencia
- Cada "step" tiene su propio tipo de UI, lógica de interacción y condición de avance
- El contenido (videos, audios, textos) está separado de la estructura del embudo
- Los guiones se generan mediante agentes de IA especializados en neurociencia de ventas
- Los assets de video/audio se producen con herramientas de IA (HeyGen, ElevenLabs)

---

## 2. Principios Fundacionales (Marco Metodológico)

Todo guión y toda arquitectura de embudo se construye sobre dos pilares:

### 2.1 Neurociencia de ventas (Jürgen Klaric — Véndele a la mente, no a la gente)

**Modelo de los 3 cerebros:**
- **Reptil** — instintivo, toma la decisión final. Responde a: sobrevivencia, control, dominación, seguridad, protección, tribu, exploración
- **Límbico** — emocional, construye el deseo. Responde a: historias, emociones, experiencias
- **Córtex** — racional, justifica la decisión después de tomada. Responde a: datos, lógica, comparaciones

**Regla central:** El 85% de toda decisión de compra es inconsciente. El discurso racional no vende — vende el instinto y la emoción. El córtex solo racionaliza lo que el reptil ya decidió.

**El código reptil del producto:**
Antes de escribir cualquier guión se identifica el código reptil dominante del producto:

| Código | Ejemplos de producto |
|---|---|
| Control | Software de gestión, automatización, dashboards |
| Seguridad | Seguros, compliance, software fiscal, auditoría |
| Protección | Servicios legales, ciberseguridad, backups |
| Dominación | Herramientas de marketing, CRMs, plataformas de ventas |
| Exploración | Cursos, viajes, nuevas tecnologías |
| Trascendencia | Inversión, legado, educación de hijos |
| Reconocimiento | Certificaciones, membresías premium, comunidades |

**Escalera emocional (orden obligatorio en el discurso):**
Seguridad → Confort → Placer

**Las 3 historias (estructura narrativa por embudo):**

| Historia | Función | Neurotransmisor activado |
|---|---|---|
| Negativa | Captura atención, toca el miedo reptil | Noradrenalina |
| Positiva | Genera deseo, activa la imaginación | Dopamina |
| Neutra | Justifica racionalmente la decisión | Acetilcolina |

**Valor simbólico vs. valor funcional:**
El lead no compra el producto — compra lo que el producto significa. Nunca se vende el feature; se vende la identidad que el producto otorga.

**Vender sin vender:**
El cerebro cierra la puerta en cuanto detecta un discurso de ventas tradicional. El embudo debe sentirse como una conversación, una experiencia o una historia — nunca como una pitch.

### 2.2 Mecánicas de gamificación aplicadas a embudos

**Principios de interrupción de patrón:**
- El lead entra esperando un formato conocido (landing, VSL, quiz)
- El primer step debe ser irreconocible como embudo de ventas
- Cada transición entre steps debe cambiar de canal o de expectativa

**Mecánicas clave:**
- **Incertidumbre variable** — el lead no sabe qué viene después (equivalente al slot machine en neurociencia)
- **Progresión percibida** — cada step avanzado crea aversión a la pérdida (Zeigarnik effect)
- **Inmersión narrativa** — el lead se convierte en personaje de una historia
- **Meta-comentario** — el embudo se explica a sí mismo mientras sucede (el lead descubre que fue diseñado para retenerlo)

**Secuencia de neurotransmisores en un embudo bien diseñado:**
1. Noradrenalina (novedad/sorpresa) → captura atención en los primeros 10 segundos
2. Dopamina (placer/recompensa) → hazlo sentir inteligente, especial, validado
3. Acetilcolina (aprendizaje) → enséñale algo que no sabía sobre su propio problema
4. Endorfina (alivio) → quítale un dolor, dale una solución clara
5. Serotonina (conexión) → crea vínculo emocional antes del CTA

---

## 3. Arquitectura del Sistema

### 3.1 Vista general (3 capas)

```
┌─────────────────────────────────────────────────────────┐
│                    CAPA DE TENANTS                      │
│  Despachos Contables │ Mote Labs │ Micopay │ +Clientes  │
└─────────────────────────────────────────────────────────┘
                           │
┌─────────────────────────────────────────────────────────┐
│                  NÚCLEO DE LA PLATAFORMA                │
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ Funnel Engine│  │Funnel Builder│  │  Analytics   │  │
│  │ State machine│  │Visual editor │  │Events/steps  │  │
│  │ Step types   │  │Step config   │  │Conversion    │  │
│  │ Session mgr  │  │Preview/pub   │  │Drop-off map  │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │Content Mgr   │  │ Lead Engine  │  │ Billing SaaS │  │
│  │Video/audio   │  │Capture+enrich│  │Plans/limits  │  │
│  │AI pipeline   │  │CRM sync      │  │Stripe        │  │
│  │CDN delivery  │  │Email/WA flows│  │Feature gating│  │
│  └──────────────┘  └──────────────┘  └──────────────┘  │
│                                                         │
│  ┌──────────────────────────────────────────────────┐   │
│  │              SISTEMA DE AGENTES IA               │   │
│  │  Agente Estratega │ Agente Copywriter │ Agente   │   │
│  │  (arquitectura)   │ (guiones/copy)    │Constructor│  │
│  └──────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────┘
                           │
┌─────────────────────────────────────────────────────────┐
│                    INFRAESTRUCTURA                       │
│  Supabase │ Cloudflare R2+Stream │ Upstash Redis│ Stripe │
└─────────────────────────────────────────────────────────┘
```

### 3.2 Modelo de multi-tenancy

```
Organization (tenant)
├── users[]          → miembros del equipo con roles
├── products[]       → cada cosa que venden
│   └── funnels[]   → embudos por producto (A/B, idioma, variante)
│       └── funnel_versions[]  → control de versiones publicadas
├── content_library  → assets de video/audio de la org
└── leads[]          → base de datos de leads por org
```

Isolation via **Supabase Row Level Security (RLS)** — todos los queries filtran automáticamente por `org_id` del usuario autenticado.

### 3.3 URL Structure

```
/                          → Landing marketing de la plataforma
/login                     → Auth (Clerk)
/dashboard                 → Panel principal del tenant
/dashboard/funnels         → Lista de embudos
/dashboard/funnels/[id]    → Builder del embudo
/dashboard/analytics       → Métricas globales
/dashboard/content         → Biblioteca de assets
/dashboard/leads           → CRM interno
/dashboard/settings        → Org settings + billing

/f/[slug]                  → Funnel público (el lead accede aquí)
/f/[slug]/[step]           → Step específico (para deep linking)
```

---

## 4. El Funnel como Máquina de Estados

### 4.1 Definición de tipos

```typescript
// Tipos de step disponibles
type StepType =
  | 'video'       // Video fullscreen con autoplay
  | 'quiz'        // Pregunta con opciones + branching por respuesta
  | 'chat'        // Simulación de WhatsApp/chat con mensajes y audios
  | 'feed'        // Simulación de TikTok/reel feed con videos
  | 'auth_gate'   // Pantalla de "acceso" / login simulado
  | 'offer'       // Página de venta final con CTA y pricing
  | 'redirect'    // Redirige a URL externa (Stripe, Calendly, etc.)

// Transición simple
type SimpleTransition = { next: string }  // step id

// Transición condicional (para quiz branching)
type ConditionalTransition = {
  conditions: Array<{
    when: string    // valor de respuesta
    next: string    // step id destino
  }>
  default: string   // fallback si no hay match
}

// Step base
interface BaseStep {
  id: string
  type: StepType
  on_complete: SimpleTransition | ConditionalTransition
}

// Configuración específica por tipo (ver sección 5)
type Step = BaseStep & { config: StepConfig[StepType] }

// Funnel completo
interface Funnel {
  id: string
  org_id: string
  product_id: string
  slug: string                    // URL pública: /f/[slug]
  name: string
  description?: string
  steps: Step[]
  entry_step_id: string           // primer step
  version: number
  published: boolean
  published_at?: string
  settings: FunnelSettings
  created_at: string
  updated_at: string
}

interface FunnelSettings {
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
    trigger_step_id: string       // en qué step pedir datos
  }
  completion: {
    redirect_url?: string
    show_offer: boolean
  }
}
```

### 4.2 Ejemplo de funnel JSON real (estructura del embudo de referencia)

```json
{
  "id": "fnl_001",
  "org_id": "org_contable",
  "slug": "despachos-cfdi",
  "name": "Embudo Despachos Contables v1",
  "entry_step_id": "step_intro_video",
  "steps": [
    {
      "id": "step_intro_video",
      "type": "video",
      "config": {
        "content_id": "vid_hombre_llamada",
        "autoplay": true,
        "muted": false,
        "show_controls": false,
        "skip_after_seconds": null,
        "transition": "automatic"
      },
      "on_complete": { "next": "step_quiz" }
    },
    {
      "id": "step_quiz",
      "type": "quiz",
      "config": {
        "question": "Si un auditor del SAT revisara tu proceso hoy, ¿qué encontraría?",
        "show_pattern_interrupt": true,
        "pattern_interrupt": {
          "type": "video_break",
          "content_id": "vid_bat_screen",
          "audio_after": {
            "content_id": "aud_quiz_joke",
            "text": "¿Pensaste que te iba a poner a contestar un quiz y llamarle innovación? jajaja"
          }
        },
        "options": [
          { "id": "a", "text": "Todo en orden, no me preocupa" },
          { "id": "b", "text": "Algunos errores que conozco y no he resuelto" },
          { "id": "c", "text": "Honestamente no lo sé, eso me preocupa" }
        ]
      },
      "on_complete": {
        "conditions": [
          { "when": "a", "next": "step_whatsapp" },
          { "when": "b", "next": "step_whatsapp" },
          { "when": "c", "next": "step_whatsapp" }
        ],
        "default": "step_whatsapp"
      }
    },
    {
      "id": "step_whatsapp",
      "type": "chat",
      "config": {
        "interface": "whatsapp",
        "sender_name": "Eric",
        "sender_avatar": "img_avatar_eric",
        "messages": [
          {
            "id": "msg_1",
            "type": "audio",
            "content_id": "aud_wa_01",
            "transcript": "No era el gancho el problema, ni el creativo. Era que tu embudo pedía atención sin habérsela ganado primero.",
            "delay_ms": 800
          },
          {
            "id": "msg_2",
            "type": "audio",
            "content_id": "aud_wa_02",
            "transcript": "Hay algo que se llama interrupción de patrón. El cerebro clasifica en milisegundos. Si puede clasificar lo que ve, lo ignora.",
            "delay_ms": 1200
          },
          {
            "id": "msg_3",
            "type": "audio",
            "content_id": "aud_wa_03",
            "transcript": "Cuando entras a una landing page común, el cerebro ya sabe de qué va todo antes de leer el headline. Ya clasificó. Ya cerró.",
            "delay_ms": 1000
          },
          {
            "id": "msg_4",
            "type": "audio",
            "content_id": "aud_wa_04",
            "transcript": "La atención es el activo más escaso del mercado. Quien controla la atención, controla la conversión.",
            "delay_ms": 900
          },
          {
            "id": "msg_5",
            "type": "text",
            "text": "Toma esto 👇",
            "delay_ms": 600
          },
          {
            "id": "msg_6",
            "type": "credentials",
            "label": "Acceso al sistema",
            "fields": {
              "usuario": "demo_cfdi_2026",
              "clave": "••••••••"
            },
            "delay_ms": 400
          }
        ]
      },
      "on_complete": { "next": "step_auth_gate" }
    },
    {
      "id": "step_auth_gate",
      "type": "auth_gate",
      "config": {
        "headline": "Acceso verificado",
        "prefill_from_chat": true,
        "cta_text": "Iniciar sesión",
        "transition_animation": "unlock"
      },
      "on_complete": { "next": "step_feed" }
    },
    {
      "id": "step_feed",
      "type": "feed",
      "config": {
        "interface": "tiktok",
        "posts": [
          {
            "id": "post_1",
            "content_id": "vid_tiktok_01",
            "likes": "12.4K",
            "comments": 847,
            "caption": "Por qué no vendes (y no es lo que crees) 👇"
          },
          {
            "id": "post_2",
            "content_id": "vid_tiktok_02",
            "likes": "8.1K",
            "comments": 512,
            "caption": "Lo que realmente vende en 2026"
          },
          {
            "id": "post_3",
            "content_id": "vid_tiktok_03",
            "likes": "31.2K",
            "comments": 2104,
            "caption": "Nada de esto lo creé a mano ⬆️"
          }
        ],
        "swipe_to_advance": true,
        "advance_after_posts": 3
      },
      "on_complete": { "next": "step_offer" }
    },
    {
      "id": "step_offer",
      "type": "offer",
      "config": {
        "show_time_spent": true,
        "headline": "El embudo que acabas de vivir",
        "subheadline": "Ahora construye uno igual para tu despacho contable",
        "pricing": {
          "original": 2997,
          "current": 997,
          "currency": "MXN",
          "period": "pago único"
        },
        "urgency": {
          "type": "deadline",
          "deadline": "2026-05-20T23:59:00Z",
          "label": "Precio de lanzamiento cierra en"
        },
        "benefits": [
          "Sistema completo de gestión de CFDIs",
          "Validación automática SAT en tiempo real",
          "Dashboard para despachos con múltiples clientes",
          "Soporte técnico dedicado 30 días"
        ],
        "cta_text": "Garantizar acceso ahora",
        "cta_url": "https://checkout.stripe.com/...",
        "guarantee": {
          "days": 30,
          "text": "Garantía incondicional de devolución"
        }
      },
      "on_complete": { "next": null }
    }
  ]
}
```

---

## 5. Especificación de Step Types

### 5.1 `video`

Reproduce un video a pantalla completa. El lead no puede saltar si `skip_after_seconds` es null. El step avanza automáticamente al terminar el video, o tras N segundos.

```typescript
interface VideoStepConfig {
  content_id: string           // referencia al asset en content library
  autoplay: boolean
  muted: boolean
  show_controls: boolean
  skip_after_seconds: number | null
  transition: 'automatic' | 'manual'  // manual = botón continuar
  overlay_cta?: {              // CTA flotante aparece a X segundos
    text: string
    appears_at: number
  }
}
```

**Cuándo usar:** Introducción del embudo, presentación del creador, videos del feed TikTok.

**Principio neurológico:** Noradrenalina — la novedad del formato retiene. El video debe comenzar in media res, sin intros, dentro de los primeros 2 segundos establecer tensión o conflicto.

---

### 5.2 `quiz`

Muestra una pregunta con opciones. Puede tener branching por respuesta. El `pattern_interrupt` es opcional y se dispara DESPUÉS de que el lead selecciona, antes de avanzar.

```typescript
interface QuizStepConfig {
  question: string
  options: Array<{
    id: string
    text: string
  }>
  show_pattern_interrupt: boolean
  pattern_interrupt?: {
    type: 'video_break' | 'text_reveal' | 'animation'
    content_id?: string
    delay_ms?: number
    audio_after?: {
      content_id: string
      text: string               // transcript del audio
    }
  }
  next_button_text?: string
}
```

**Cuándo usar:** Romper el patrón de "quiz de diagnóstico falso". El quiz en este sistema no es un diagnóstico real — es una interrupción. Las respuestas pueden conducir a paths diferentes pero el contenido principal es el mismo.

**Principio neurológico:** El Efecto Zeigarnik activa — el lead quiere completar lo que empezó. El pattern interrupt reencuadra la relación: el embudo se ríe de sí mismo antes de que el lead pueda hacerlo.

---

### 5.3 `chat`

Simula una conversación de WhatsApp o Messenger. Los mensajes aparecen en secuencia con delays realistas. Soporta texto, audio reproducible e imágenes. Es el step de mayor retención.

```typescript
interface ChatStepConfig {
  interface: 'whatsapp' | 'messenger' | 'sms' | 'telegram'
  sender_name: string
  sender_avatar: string          // content_id de imagen
  messages: Array<ChatMessage>
  advance_mode: 'automatic' | 'manual' | 'after_last_message'
}

type ChatMessage =
  | { type: 'text'; text: string; delay_ms: number }
  | { type: 'audio'; content_id: string; transcript: string; delay_ms: number }
  | { type: 'image'; content_id: string; caption?: string; delay_ms: number }
  | { type: 'credentials'; label: string; fields: Record<string, string>; delay_ms: number }
  | { type: 'typing_indicator'; duration_ms: number }
```

**Cuándo usar:** Entrega del núcleo educativo/persuasivo del embudo. Es el equivalente al "VSL" pero en formato conversacional. Aquí van los audios con la metodología de las 3 historias.

**Principio neurológico:** Serotonina — la simulación de una conversación personal activa conexión. El cerebro no distingue un audio de WhatsApp real de uno simulado a nivel emocional. La voz humana (ElevenLabs clonado) es exponencialmente más efectiva que texto.

**Estructura de audios recomendada:**
- Audio 1: Historia negativa (el problema real, no el síntoma)
- Audio 2: El mecanismo (por qué existe el problema)
- Audio 3: Historia positiva (cómo se ve la solución)
- Audio 4: Historia neutra (prueba social / dato que justifica)

---

### 5.4 `feed`

Simula un feed de TikTok o Reels. El lead hace scroll entre videos. Incluye UI de likes, comentarios, username, caption. Es el step de meta-comentario — aquí el embudo se explica a sí mismo.

```typescript
interface FeedStepConfig {
  interface: 'tiktok' | 'reels' | 'youtube_shorts'
  posts: Array<{
    id: string
    content_id: string           // video
    likes: string                // "12.4K"
    comments: number
    shares?: number
    caption: string
    username?: string
    user_avatar?: string
  }>
  swipe_to_advance: boolean
  advance_after_posts: number    // cuántos videos debe ver antes de continuar
  show_ui_chrome: boolean        // íconos, botones, navbar de TikTok
}
```

**Cuándo usar:** Tercer o cuarto step del embudo. Aquí van los videos donde se hace el meta-comentario: "lo que acaba de pasarte fue calculado miliméticamente". Es el momento de presentar el producto de forma implícita — el lead ya está dentro de la narrativa.

**Principio neurológico:** Dopamina — el scroll infinito es el mecanismo de dopamina más potente conocido. Al reproducirlo dentro del embudo, se transfiere esa asociación al contenido del embudo.

---

### 5.5 `auth_gate`

Simula una pantalla de login o acceso. Puede pre-rellenar credenciales desde el step anterior (chat). Crea la ilusión de acceso exclusivo a un sistema.

```typescript
interface AuthGateStepConfig {
  headline: string
  subheadline?: string
  prefill_from_chat: boolean     // usa credenciales enviadas en step chat anterior
  fields: Array<{
    name: string
    label: string
    type: 'text' | 'password' | 'email'
    prefilled_value?: string
  }>
  cta_text: string
  transition_animation: 'unlock' | 'fade' | 'slide' | 'glitch'
  capture_lead: boolean          // si true, guarda email/datos como lead
}
```

**Cuándo usar:** Entre el chat y el feed. Refuerza la sensación de acceso exclusivo, hace que el contenido que viene parezca un privilegio, no una venta.

**Principio neurológico:** Control + Pertenencia (códigos reptiles). El lead siente que fue seleccionado para acceder a algo, no que le están vendiendo.

---

### 5.6 `offer`

Página de venta final. Es el único step que se parece a una página de ventas convencional — pero el lead llega emocionalmente preparado porque vivió toda la experiencia anterior.

```typescript
interface OfferStepConfig {
  show_time_spent: boolean       // "llevas X minutos en esta experiencia"
  headline: string
  subheadline?: string
  body_html?: string
  media?: {
    type: 'video' | 'image'
    content_id: string
  }
  pricing: {
    original?: number
    current: number
    currency: string
    period?: string              // "pago único", "/mes", etc.
  }
  urgency?: {
    type: 'deadline' | 'units' | 'none'
    deadline?: string            // ISO date
    units_remaining?: number
    label: string
  }
  benefits: string[]
  cta_text: string
  cta_url: string
  cta_type: 'external' | 'stripe_checkout' | 'calendly' | 'whatsapp'
  social_proof?: Array<{
    name: string
    text: string
    avatar?: string
  }>
  guarantee?: {
    days: number
    text: string
  }
  faq?: Array<{
    question: string
    answer: string
  }>
}
```

**Principio neurológico:** Escalera emocional de Klaric — el copy de la offer debe seguir: Seguridad → Confort → Placer. El headline toca seguridad, los benefits tocan confort, el cierre toca placer. El precio se presenta al final, nunca al inicio.

---

### 5.7 `redirect`

Step terminal que redirige a URL externa. Sin UI propia.

```typescript
interface RedirectStepConfig {
  url: string
  delay_ms: number               // breve pausa antes de redirigir
  open_in: 'same_tab' | 'new_tab'
}
```

---

## 6. Schema de Base de Datos

```sql
-- Organizaciones (tenants)
CREATE TABLE organizations (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT NOT NULL,
  slug        TEXT UNIQUE NOT NULL,
  plan        TEXT NOT NULL DEFAULT 'free',  -- free | starter | pro | enterprise
  stripe_customer_id TEXT,
  settings    JSONB DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Usuarios
CREATE TABLE users (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  clerk_id    TEXT UNIQUE NOT NULL,
  email       TEXT NOT NULL,
  role        TEXT NOT NULL DEFAULT 'member',  -- owner | admin | member
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Productos
CREATE TABLE products (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  name        TEXT NOT NULL,
  description TEXT,
  reptilian_code TEXT,           -- control | security | dominance | etc.
  symbolic_value TEXT,
  avatar_definition JSONB,       -- perfil del cliente ideal
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Embudos
CREATE TABLE funnels (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  product_id  UUID REFERENCES products(id) ON DELETE SET NULL,
  name        TEXT NOT NULL,
  slug        TEXT NOT NULL,
  published   BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(org_id, slug)
);

-- Versiones de embudos (control de versiones)
CREATE TABLE funnel_versions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  funnel_id   UUID REFERENCES funnels(id) ON DELETE CASCADE,
  version     INTEGER NOT NULL,
  config      JSONB NOT NULL,    -- el JSON completo del embudo (steps, settings)
  is_active   BOOLEAN DEFAULT FALSE,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(funnel_id, version)
);

-- Assets de contenido (videos, audios, imágenes por org)
CREATE TABLE content_items (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  type        TEXT NOT NULL,     -- video | audio | image
  name        TEXT NOT NULL,
  url         TEXT NOT NULL,     -- Cloudflare R2 URL
  cdn_url     TEXT,              -- Cloudflare Stream URL para videos
  duration_s  INTEGER,           -- duración en segundos
  size_bytes  BIGINT,
  metadata    JSONB DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Leads
CREATE TABLE leads (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id      UUID REFERENCES organizations(id) ON DELETE CASCADE,
  funnel_id   UUID REFERENCES funnels(id) ON DELETE SET NULL,
  email       TEXT,
  phone       TEXT,
  name        TEXT,
  utm_source  TEXT,
  utm_medium  TEXT,
  utm_campaign TEXT,
  metadata    JSONB DEFAULT '{}',
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- Sesiones de usuario en el embudo
CREATE TABLE sessions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  funnel_id       UUID REFERENCES funnels(id) ON DELETE CASCADE,
  funnel_version_id UUID REFERENCES funnel_versions(id),
  lead_id         UUID REFERENCES leads(id) ON DELETE SET NULL,
  current_step_id TEXT,
  started_at      TIMESTAMPTZ DEFAULT NOW(),
  completed_at    TIMESTAMPTZ,
  converted       BOOLEAN DEFAULT FALSE,
  time_spent_s    INTEGER DEFAULT 0,
  metadata        JSONB DEFAULT '{}'
);

-- Eventos de analytics (append-only)
CREATE TABLE events (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  UUID REFERENCES sessions(id) ON DELETE CASCADE,
  funnel_id   UUID REFERENCES funnels(id) ON DELETE CASCADE,
  step_id     TEXT,
  type        TEXT NOT NULL,
  -- step_viewed | step_completed | quiz_answered | audio_played
  -- video_watched | cta_clicked | converted | abandoned
  timestamp   TIMESTAMPTZ DEFAULT NOW(),
  data        JSONB DEFAULT '{}'
);

-- Row Level Security
ALTER TABLE organizations  ENABLE ROW LEVEL SECURITY;
ALTER TABLE users          ENABLE ROW LEVEL SECURITY;
ALTER TABLE products       ENABLE ROW LEVEL SECURITY;
ALTER TABLE funnels        ENABLE ROW LEVEL SECURITY;
ALTER TABLE funnel_versions ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_items  ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads          ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions       ENABLE ROW LEVEL SECURITY;
ALTER TABLE events         ENABLE ROW LEVEL SECURITY;

-- Política base: el usuario solo ve datos de su org
CREATE POLICY "org_isolation" ON funnels
  FOR ALL USING (org_id = (SELECT org_id FROM users WHERE clerk_id = auth.uid()));
-- (replicar patrón para todas las tablas)
```

---

## 7. Sistema de Agentes IA

### 7.1 Arquitectura de agentes

Tres agentes en cadena. El output de cada uno alimenta al siguiente. El Agente Constructor produce el JSON final del embudo listo para cargar en la plataforma.

```
Input: { producto, avatar, objetivo }
         │
         ▼
┌─────────────────────┐
│  Agente Estratega   │  → Define: reptilian_code, symbolic_value,
│  (neurociencia +    │           step_sequence, narrative_arc
│   arquitectura)     │
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ Agente Copywriter   │  → Genera: guión por step, copy de offer,
│ (guiones con        │           scripts de video, transcripts de audio
│  metodología Klaric)│
└─────────────────────┘
         │
         ▼
┌─────────────────────┐
│ Agente Constructor  │  → Produce: funnel JSON válido para la plataforma
│ (schema + JSON      │           + content briefs para HeyGen/ElevenLabs
│  generation)        │
└─────────────────────┘
```

### 7.2 Agente Estratega — System Prompt Base

```
Eres un arquitecto de experiencias de conversión especializado en neurociencia de ventas y gamificación de embudos.

Tu trabajo es diseñar la ARQUITECTURA de un embudo gamificado dado un producto, un avatar y un objetivo de conversión.

## Principios que guían tu trabajo

### Los 3 cerebros (Paul MacLean via Jürgen Klaric)
- Reptil: toma la decisión real. Responde a sobrevivencia, control, dominación, seguridad, protección, tribu.
- Límbico: construye el deseo. Responde a historias, emociones, experiencias memorables.
- Córtex: justifica la decisión después de tomada. Responde a lógica, datos, comparaciones.
- El 85% de toda decisión es inconsciente. Nunca el discurso racional cierra la venta.

### Regla de atención
El cerebro clasifica cualquier estímulo en los primeros 2 segundos. Si puede clasificarlo, lo ignora.
El embudo debe ser inclasificable durante el mayor tiempo posible.

### Secuencia de neurotransmisores
1. Noradrenalina (novedad/sorpresa) → primeros 10 segundos
2. Dopamina (placer/recompensa) → validación, hacer sentir inteligente
3. Acetilcolina (aprendizaje) → enseñar algo nuevo sobre su problema
4. Endorfina (alivio) → quitar el dolor, dar solución
5. Serotonina (conexión) → vínculo emocional antes del CTA

### Las 3 historias
- Negativa: captura atención, toca el miedo reptil (no dice "los problemas son X" — MUESTRA una situación)
- Positiva: genera acción, activa imaginación de la solución
- Neutra: justifica racionalmente, protege el ego del comprador

### Escalera emocional (orden obligatorio en offer)
Seguridad → Confort → Placer

### Códigos reptiles disponibles
control | seguridad | protección | dominación | reconocimiento |
trascendencia | pertenencia | exploración | libertad | autonomía

## Tu output

Devuelve un JSON con esta estructura:

{
  "reptilian_code": "string",
  "symbolic_value": "string (qué compra realmente, no el feature)",
  "primary_fear": "string (miedo reptil específico del avatar)",
  "narrative_arc": "string (la historia de 2 líneas del embudo)",
  "step_sequence": [
    {
      "step_type": "video|quiz|chat|feed|auth_gate|offer",
      "purpose": "string",
      "neurological_goal": "string",
      "key_message": "string"
    }
  ],
  "pattern_interrupt_moments": ["string"],
  "offer_emotional_ladder": {
    "security": "string",
    "comfort": "string",
    "pleasure": "string"
  }
}
```

### 7.3 Agente Copywriter — System Prompt Base

```
Eres un copywriter especializado en neuroventas y embudos gamificados.

Recibes el output del Agente Estratega (arquitectura) y produces los guiones completos de cada step.

## Reglas de escritura

### Lo que NUNCA haces
- Usar frases de venta obvias: "aprovecha esta oportunidad única", "no te lo pierdas"
- Empezar con el producto — empiezas con el dolor o la historia
- Hablar de features — hablas de transformaciones y significados
- Hacer promesas sin evidencia — todo argumento va anclado a algo real

### Lo que SIEMPRE haces
- Escribir en primera persona del lead ("tú sabes que...", "llevas meses...")
- Nombrar el dolor específico, no el genérico
- Usar historias concretas con personajes y situaciones, no abstracciones
- Terminar cada audio/sección con una apertura al siguiente (cliffhanger suave)

### Para audios de WhatsApp
- Duración objetivo: 25-45 segundos por audio
- Tono: conversacional, como si fuera un amigo experto
- Primer audio: historia negativa (situación real, no problema genérico)
- Segundo audio: el mecanismo (por qué pasa, no culpa al lead)
- Tercer audio: historia positiva (cómo se ve la salida)
- Cuarto audio: historia neutra (dato, prueba social, razón lógica)

### Para videos de TikTok/feed
- Los primeros 3 segundos son todo — empieza con el conflicto, no la introducción
- El hook es una afirmación contraintuitiva o una pregunta que duele
- El meta-comentario va en el segundo o tercer video: el embudo habla de sí mismo

### Para la offer
- Headline toca seguridad (protege algo valioso)
- Benefits tocan confort (elimina fricciones)
- Cierre toca placer (imagina el resultado)
- Precio se presenta al final, nunca al inicio
- La garantía no es una cláusula legal — es una declaración de confianza

## Output

Para cada step, produce:
{
  "step_id": "string",
  "step_type": "string",
  "scripts": [
    {
      "element": "string (video_script | audio_1 | headline | benefit_1...)",
      "content": "string",
      "duration_s": number | null,
      "notes_for_production": "string"
    }
  ]
}
```

---

## 8. Pipeline de Generación de Contenido con IA

### 8.1 Herramientas por tipo de asset

| Asset | Herramienta | Uso en el embudo |
|---|---|---|
| Video con avatar humano | HeyGen Studio / API | Intro video, videos del feed TikTok |
| Voz clonada para audios | ElevenLabs API | Audios de WhatsApp, narración |
| Efectos y transiciones | CapCut (manual) o Remotion (código) | Bat rompiendo pantalla, glitch effects |
| Video creativo / B-roll | Runway Gen-3 o Kling | Imágenes de apoyo, fondos |
| Imagen de avatar/persona | Midjourney o Flux | Fotos de perfil, testimonios |

### 8.2 Flujo de producción de un embudo

```
1. Agentes IA generan arquitectura + guiones
         │
2. Content briefs se extraen automáticamente
   (qué videos grabar, qué audios generar, qué imágenes necesitar)
         │
3. Assets se generan con HeyGen/ElevenLabs
   (manual en fase 1, automatizado via API en fase 5)
         │
4. Assets se suben al Content Manager de la plataforma
   y se asignan a los steps correspondientes
         │
5. Funnel JSON se carga o genera desde el Builder
         │
6. Preview → ajustes → Publish
         │
7. Analytics monitorea conversión por step
```

### 8.3 Especificaciones de producción por step

**Step `video` (intro):**
- Duración: 45-90 segundos
- Formato: vertical 9:16 o cuadrado 1:1
- Empieza in media res — sin logo, sin intro
- El speaker mira a cámara, tono directo, sin teleprompter visible
- HeyGen: avatar personalizado o stock de alta fidelidad

**Step `chat` (audios de WhatsApp):**
- 4 audios de 25-45 segundos cada uno
- ElevenLabs: clonar voz del creador o usar voz stock
- Tono conversacional, pequeñas imperfecciones naturales están bien
- No música de fondo

**Step `feed` (videos TikTok):**
- 2-3 videos de 30-60 segundos
- Mismo speaker que el video de intro (consistencia)
- Captions quemados en el video (CapCut auto-caption)
- Último video = meta-comentario del embudo

---

## 9. Tech Stack Completo

### 9.1 Frontend

```
Next.js 14 (App Router)
├── /app/(marketing)       → Landing de la plataforma
├── /app/(auth)            → Login/signup (Clerk)
├── /app/(dashboard)       → Builder, analytics, content, leads
└── /app/f/[slug]          → Renderer del embudo (público)
    └── /app/f/[slug]/[step]

TypeScript estricto
Tailwind CSS
shadcn/ui para componentes del builder
Framer Motion para animaciones del renderer
tRPC para comunicación type-safe con backend
```

### 9.2 Backend

```
Next.js API Routes + tRPC routers
├── trpc/funnel.ts         → CRUD de funnels y versiones
├── trpc/content.ts        → Upload y gestión de assets
├── trpc/analytics.ts      → Ingesta y consulta de eventos
├── trpc/leads.ts          → Gestión de leads
├── trpc/billing.ts        → Stripe webhooks y plans
└── trpc/agents.ts         → Invocación de agentes IA (Anthropic API)

Anthropic API (claude-sonnet-4-5) para los 3 agentes
```

### 9.3 Infraestructura

```
Supabase
├── PostgreSQL + RLS        → Base de datos principal
├── Realtime               → Analytics en tiempo real
└── Storage                → Assets pequeños (avatares, thumbnails)

Cloudflare
├── R2                     → Almacenamiento de videos y audios
├── Stream                 → Delivery y transcoding de video
└── Pages / Workers        → CDN y edge functions opcionales

Upstash Redis              → Estado de sesión del embudo (volátil)
Clerk                      → Auth multi-tenant con Organizations API
Stripe                     → Billing SaaS + checkout del producto del cliente
Vercel                     → Deploy del frontend y API routes
```

### 9.4 Variables de entorno requeridas

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Clerk
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=

# Cloudflare R2
CF_ACCOUNT_ID=
CF_R2_ACCESS_KEY_ID=
CF_R2_SECRET_ACCESS_KEY=
CF_R2_BUCKET_NAME=
NEXT_PUBLIC_CF_STREAM_CUSTOMER_SUBDOMAIN=

# Upstash Redis
UPSTASH_REDIS_REST_URL=
UPSTASH_REDIS_REST_TOKEN=

# Stripe
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=

# Anthropic
ANTHROPIC_API_KEY=

# HeyGen (fase 5)
HEYGEN_API_KEY=

# ElevenLabs (fase 5)
ELEVENLABS_API_KEY=
```

---

## 10. Fases de Desarrollo

### Fase 1 — Renderer + 3 Productos Propios (Semanas 1-4)

**Objetivo:** Tener los 3 embudos propios (Despachos, Mote Labs, Micopay) funcionando en producción. Sin builder — los JSONs se editan a mano.

**Entregables:**
- Renderer funcional que ejecuta cualquier funnel JSON
- 5 step types implementados: `video`, `quiz`, `chat`, `feed`, `offer`
- Session tracking básico (Redis)
- Lead capture en `auth_gate` y `offer`
- Deploy en Vercel

**No incluye:** builder UI, analytics dashboard, multi-tenancy completo, billing.

---

### Fase 2 — Builder Visual (Semanas 5-8)

**Objetivo:** Un cliente técnico puede crear y publicar su propio embudo sin editar JSON.

**Entregables:**
- Sidebar de steps con drag-to-reorder
- Panel de configuración por step type
- Preview en tiempo real
- Publish / unpublish
- Content library básica (upload de videos/audios)

---

### Fase 3 — Multi-tenancy + Billing (Semanas 9-12)

**Objetivo:** La plataforma es vendible. Clientes pueden registrarse, crear su org y pagar.

**Entregables:**
- Auth con Clerk (orgs multi-usuario)
- RLS completo en Supabase
- Plans en Stripe (Free / Starter / Pro)
- Feature gating por plan
- Onboarding flow para nuevos tenants

---

### Fase 4 — Analytics (Semanas 13-16)

**Objetivo:** El cliente sabe exactamente dónde pierde a los leads y puede optimizar.

**Entregables:**
- Dashboard de conversión por step
- Drop-off funnel visual
- Heatmap de abandono
- A/B testing entre versiones de funnel
- Export de datos

---

### Fase 5 — Pipeline IA completo (Semanas 17-24)

**Objetivo:** El cliente genera guiones y videos sin salir de la plataforma.

**Entregables:**
- Agente Estratega integrado en el builder
- Agente Copywriter generando guiones por step
- Agente Constructor generando el JSON del embudo
- Integración HeyGen API para generar videos desde guión
- Integración ElevenLabs API para generar audios de WhatsApp
- Workflow completo: briefing → arquitectura → guiones → assets → embudo publicado

---

## 11. Productos Propios (Primeros 3 Tenants)

### 11.1 Despachos Contables

**Producto:** Software de gestión de CFDIs y facturación electrónica para México. Enfocado en despachos contables y contadores independientes.

**Avatar:** Contador con 3-15 años de experiencia, maneja entre 10 y 50 clientes activos, usa SAT portal + XML manual. Principal dolor: errores en CFDI 4.0, tiempo invertido en validación manual, miedo a auditorías.

**Código reptil dominante:** Control + Seguridad

**Valor simbólico:** "El contador que nunca falla. El que sus clientes nunca cuestionan."

**Funnel:** Ver sección 4.2 (ejemplo completo).

---

### 11.2 Mote Labs

**Producto:** Consultoría técnica especializada. Servicios: Document Intelligence / IA, Backend y Cloud, Web3 / Blockchain, MVP Acceleration.

**Avatar:** Founder técnico o CTO de startup early-stage en LATAM. Quiere construir rápido, no tiene presupuesto para equipo grande, ha quemado dinero con agencias genéricas.

**Código reptil dominante:** Velocidad + Control + Dominación (quiere ganar a la competencia)

**Valor simbólico:** "El equipo técnico que trabaja como co-founder, no como proveedor."

**Funnel a diseñar:** Secuencia video → chat (conversación técnica) → offer (llamada de diagnóstico). Más directo que el de Despachos — el avatar es más analítico.

---

### 11.3 Micopay

**Producto:** Protocolo de micropagos cross-chain sobre Stellar/Soroban para agentes de IA. Infraestructura x402 para que agentes paguen servicios entre sí de forma atómica.

**Avatar:** Desarrollador de agentes IA, founder de AI startup, entusiasta de Web3 con mentalidad de builder. Busca primitivas de pago que no requieran intermediarios.

**Código reptil dominante:** Exploración + Autonomía + Dominación (ser early adopter)

**Valor simbólico:** "El desarrollador que construyó la infraestructura antes de que todos la necesiten."

**Funnel a diseñar:** Más técnico y conceptual. Puede empezar con la demo del protocolo en sí — el embudo demuestra lo que vende (igual que el embudo gamificado del ejemplo).

**Nota:** Contexto técnico completo disponible en el repo de GitHub (pendiente de compartir).

---

## 12. Convenciones de Código

### 12.1 Estructura de carpetas del proyecto

```
/
├── apps/
│   └── web/                    # Next.js app
│       ├── app/
│       │   ├── (marketing)/    # Landing público
│       │   ├── (auth)/         # Login/signup
│       │   ├── (dashboard)/    # Panel del builder
│       │   └── f/[slug]/       # Renderer público
│       ├── components/
│       │   ├── funnel/         # Componentes del renderer
│       │   │   ├── steps/      # VideoStep, QuizStep, ChatStep...
│       │   │   └── FunnelRunner.tsx
│       │   ├── builder/        # Componentes del builder
│       │   └── ui/             # shadcn components
│       └── lib/
│           ├── trpc/           # tRPC client + server
│           ├── supabase/       # Supabase client
│           └── agents/         # Invocación de agentes IA
├── packages/
│   ├── funnel-types/           # Types compartidos (Step, Funnel, etc.)
│   └── funnel-validator/       # Validación de JSON de embudo (Zod)
└── docs/                       # Este documento + especificaciones adicionales
```

### 12.2 Naming conventions

```typescript
// Componentes: PascalCase
FunnelRunner, VideoStep, QuizStep, ChatMessage

// Hooks: camelCase con prefijo use
useFunnelSession, useStepTransition, useAnalyticsEvent

// API routes (tRPC): camelCase
funnel.create, funnel.publish, analytics.trackEvent

// Database: snake_case
org_id, funnel_id, content_items, created_at

// Step IDs en JSON: snake_case con prefijo step_
step_intro_video, step_quiz_main, step_whatsapp_chat
```

### 12.3 Validación de funnel JSON

Todo funnel JSON debe pasar validación con Zod antes de publicarse. El validator verifica:
- Que `entry_step_id` existe como step
- Que todos los `on_complete.next` apuntan a step IDs existentes
- Que no hay ciclos infinitos (salvo los intencionales)
- Que todos los `content_id` referenciados existen en la content library de la org
- Que los campos requeridos por cada step type están presentes

---

## 13. Pendientes y Decisiones Abiertas

| Item | Decisión requerida | Contexto |
|---|---|---|
| Contexto técnico Micopay | Pendiente de compartir repo GitHub | Se diseñará el funnel de Micopay cuando esté disponible |
| Documentación Despachos Contables | Pendiente de compartir carpeta de producto | Para afinar avatar, pricing y guión del embudo |
| Documentación Mote Labs | Pendiente de compartir documentos adicionales | Para afinar propuesta de valor y avatar técnico |
| Hosting de videos (Cloudflare Stream vs Bunny.net) | Evaluar precios con volumetría estimada | CF Stream cobra por minuto; Bunny por bandwidth |
| Framework de agentes (tRPC directo vs LangChain) | Recomendación: tRPC directo con Anthropic SDK | Más control, menos overhead. LangChain solo si la complejidad lo justifica |
| Idioma de la plataforma | ¿Español o inglés primero? | Los 3 productos propios son en español; clientes futuros pueden ser en inglés |
| Step type `redirect` | ¿Incluir en fase 1? | Simple de implementar, útil para integrar Calendly y Stripe checkout |

---



---

## 14. Marco de Neurociencia Aplicada

Esta sección consolida los principios científicos que fundamentan el diseño de cada embudo y el trabajo de los agentes de IA. Proviene de dos fuentes primarias:

- **Véndele a la mente, no a la gente** — Jürgen Klaric (marco estructural)
- **Brainfluence: 100 formas de convencer y persuadir** — Roger Dooley (palancas de ejecución)

Klaric define **qué decir y por qué funciona**. Dooley define **cómo estructurarlo, presentarlo y optimizarlo**.

---

### 14.1 Marco Klaric — Los principios fundacionales

#### El modelo de los 3 cerebros

Toda decisión de compra pasa por tres capas cerebrales con pesos distintos:

| Cerebro | Función | Peso en decisión | Qué activa |
|---|---|---|---|
| Reptil | Instinto / supervivencia | 85% (inconsciente) | Control, seguridad, dominación, protección, tribu, exploración |
| Límbico | Emoción / deseo | Construye el querer | Historias, emociones, experiencias memorables |
| Córtex | Razón / justificación | Solo racionaliza post-decisión | Lógica, datos, comparaciones |

**Regla central:** El 85% de toda decisión de compra es inconsciente. El discurso racional no cierra ventas — lo hace el reptil. El córtex solo construye la historia que el comprador se cuenta a sí mismo después de decidir.

#### Identificación del Código Reptil

Antes de escribir cualquier guión, el Agente Estratega identifica el código reptil dominante del producto:

| Código | Productos típicos |
|---|---|
| Control | Software de gestión, automatización, dashboards, CRMs |
| Seguridad | Compliance fiscal, auditoría, ciberseguridad, seguros |
| Protección | Servicios legales, respaldo de datos, salud |
| Dominación | Herramientas de marketing, plataformas de ventas, IA |
| Reconocimiento | Certificaciones, membresías premium, comunidades |
| Trascendencia | Inversión, legado, educación |
| Exploración | Tecnología emergente, viajes, cursos |
| Pertenencia | Comunidades, redes profesionales |

**Ejemplos de los 3 productos propios:**
- Despachos Contables → **Control + Seguridad** ("nunca más pierdas el control de un CFDI")
- Mote Labs → **Control + Dominación** ("el equipo técnico que trabaja como co-founder, no como proveedor")
- Micopay → **Exploración + Autonomía** ("infraestructura antes de que todos la necesiten")

#### Valor simbólico vs. valor funcional

El lead no compra el producto — compra lo que el producto significa. El copy nunca vende el feature; siempre vende la identidad que el producto otorga.

| Producto | Feature (no usar) | Valor simbólico (usar) |
|---|---|---|
| Software de facturas | Validación automática de CFDI | El contador que nunca falla ante el SAT |
| Consultoría técnica | Desarrollo de MVPs | El founder que construyó rápido y bien |
| Protocolo de pagos | HTLCs cross-chain | El developer que construyó la infraestructura del futuro |

#### Las 3 historias — estructura narrativa obligatoria

Todo embudo completo debe incluir los 3 tipos de historia en este orden:

| Historia | Función neurológica | Neurotransmisor | Posición en embudo |
|---|---|---|---|
| Negativa | Captura atención, toca el miedo reptil | Noradrenalina | Step 1-2 (video intro / quiz) |
| Positiva | Genera deseo, activa imaginación de la solución | Dopamina | Step 3 (chat audios 3-4) |
| Neutra | Justifica racionalmente la decisión post-emocional | Acetilcolina | Step 5 (offer — prueba social) |

**Estructura de audios de WhatsApp siguiendo las 3 historias:**

```
Audio 1: Historia negativa — el problema real (no el síntoma), con personaje y situación concreta
Audio 2: El mecanismo — por qué existe el problema (sin culpar al lead)
Audio 3: Historia positiva — cómo se ve la salida, con transformación narrativa
Audio 4: Historia neutra — dato, prueba social o razón lógica que justifica la decisión
```

#### Escalera emocional — orden obligatorio en el step `offer`

```
1. Seguridad → el lead primero necesita sentir que está protegido
2. Confort   → eliminar la fricción, mostrar facilidad
3. Placer    → el resultado final deseable
```

El precio se presenta al final, nunca al inicio.

#### Secuencia de neurotransmisores en un embudo bien diseñado

```
Noradrenalina (novedad/sorpresa)   → Primeros 10 segundos del video intro
Dopamina (placer/recompensa)       → Quiz + auth_gate (el lead se siente especial)
Acetilcolina (aprendizaje)         → Audios de WhatsApp (aprende algo nuevo sobre su problema)
Endorfina (alivio del dolor)       → Resolución narrativa en audio 3-4
Serotonina (conexión emocional)    → Feed TikTok + meta-comentario, vínculo antes del CTA
```

#### Vender sin vender

El cerebro cierra la puerta en cuanto detecta un discurso de ventas tradicional. El embudo debe sentirse como una experiencia, una historia o una conversación — nunca como un pitch. El step `chat` es el vehículo más efectivo porque simula intimidad conversacional.

---

### 14.2 Marco Dooley — Las 15 palancas de ejecución

#### Palanca 1: Dolor de pagar — y cómo eliminarlo

El cerebro activa el centro del dolor al momento de comprar. El dolor no es proporcional al monto sino al contexto y la percepción de justicia.

**Reglas para el step `offer`:**
- Presentar el precio en unidades pequeñas: "menos de $X al día" en vez del total anual
- El precio nunca aparece solo: siempre rodeado de lo que incluye
- Garantía = analgésico neurológico, siempre presente
- Paquetes siempre sobre items individuales: el cerebro no puede asignar dolor a cada componente
- El anclaje de valor se construye en los steps anteriores, antes de mostrar precio

#### Palanca 2: Anclaje de precio

El primer número que ve el cerebro se convierte en referencia. Todo lo posterior se evalúa en relación a ese ancla. Anclas aleatorias e irrelevantes también afectan la disposición a pagar.

**Aplicación:**
- Mostrar siempre el precio "original" o "de mercado" ANTES del precio de lanzamiento
- El step `chat` puede mencionar valor de forma casual antes de llegar a la oferta
- Nunca usar números redondos: $997 > $1,000 por precisión percibida
- Los números precisos sugieren que el precio fue calculado cuidadosamente, no inventado

#### Palanca 3: El producto señuelo

Añadir una opción inferior o superior cambia drásticamente cuál elige el comprador. El cerebro necesita comparar — no puede evaluar valor absoluto.

**Regla de 3 opciones en el step `offer`:**
```
Plan Básico    ($X)  → El que pocos elegirán
Plan Principal ($Y)  → El que quieres vender — siempre el del medio
Plan Completo  ($Z)  → El señuelo que hace que Y parezca razonable
```

El plan Z no necesita venderse bien — su función es hacer que Y parezca la elección inteligente.

#### Palanca 4: Reducir opciones aumenta ventas

Experimento con mermeladas: 24 opciones → 3% conversión. 6 opciones → 30% conversión. 10x más ventas con menos opciones.

**Reglas de diseño:**
- Step `quiz`: máximo 3 opciones, nunca 4 o 5
- Step `offer`: máximo 3 planes
- El Builder: los tenants ven pocas opciones por categoría en el editor
- Principio: más opciones = más fatiga cognitiva = menos conversión

#### Palanca 5: Los sentidos crean asociaciones emocionales directas

El 75% de las emociones son generadas por el olfato. Los olores y sonidos bypasean el procesamiento consciente y activan directamente el sistema límbico. En el mundo digital, el audio es el equivalente más cercano al olfato.

**Aplicación:**
- Los audios de WhatsApp van directo al límbico — más poderosos que texto equivalente
- El sonido de "mensaje recibido" crea anticipación pavloviana
- La música de fondo en los videos del feed TikTok es funcionalmente relevante, no decorativa
- ElevenLabs: el timbre y tono de la voz crean asociaciones emocionales — elegir voz que transmita autoridad sin distancia

#### Palanca 6: El papel y lo tangible crea más emoción

El cerebro procesa lo físico/tangible con más emoción y deja huella más profunda que lo puramente digital.

**Aplicación:**
- El step `auth_gate` simula tangibilidad (credenciales "físicas" enviadas en el chat)
- Bonus en PDF descargable tiene más peso percibido que "acceso a módulo digital"
- Si el producto tiene componente físico, mencionarlo explícitamente eleva el valor percibido

#### Palanca 7: Fluencia cognitiva — tipografía afecta percepción de esfuerzo

Tipografía compleja hace que las tareas parezcan más largas. Tipografía simple hace que la acción parezca rápida. PERO: tipografía ligeramente más elaborada en descripciones de producto sugiere mayor sofisticación.

**Reglas de diseño del renderer:**

| Elemento | Tipografía | Por qué |
|---|---|---|
| CTA buttons | Simple, bold, grande | La acción debe parecer fácil |
| Precio | Simple, clara | Eliminar fricción en el momento de decisión |
| Descripción de beneficios | Ligeramente más elaborada | Sugiere sofisticación del producto |
| Instrucciones de uso | Simple, corta | Baja la barrera de adopción percibida |

#### Palanca 8: Las historias sincronizan cerebros neurológicamente

Cuando alguien escucha una historia, su cerebro se activa en los mismos patrones que el del narrador — medido con IRMf. Las anécdotas son más persuasivas que las estadísticas porque el cerebro las vive como experiencias propias.

**Estructura narrativa obligatoria para cada audio:**
```
1. Personaje identificable (nombre o perfil específico)
2. Situación de conflicto específica (no genérica)
3. Momento de tensión máxima
4. Transformación o descubrimiento
5. Apertura al siguiente audio (cliffhanger suave)
```

Regla del Agente Copywriter: ningún audio es una lista de features. Siempre es una historia con personaje.

#### Palanca 9: "Gratis" y "Nuevo" son triggers neurológicos de dopamina

"Gratis" desactiva el análisis de riesgo en el cerebro — incluso cuando la alternativa pagada es objetivamente mejor. "Nuevo" activa el centro de recompensa aunque el concepto no sea fundamentalmente nuevo.

**Aplicación:**
- Todo step `offer` incluye algo con el label "gratis" — bonus, sesión, template, acceso
- El step `auth_gate` refuerza la sensación de recibir algo sin costo (acceso exclusivo percibido)
- El copy de videos usa "una forma nueva de..." aunque el concepto no sea nuevo
- Framing: "Acceso gratuito incluido a X" > "X incluido"

#### Palanca 10: Reciprocidad — dar primero crea obligación neurológica

La reciprocidad es proporcional al tamaño del regalo. El grupo que recibió 4 postales donó 75% más que el grupo sin regalo.

**Arquitectura de reciprocidad en el embudo:**
```
Step chat (audios)    → Regalo 1: educación e insights valiosos
Step auth_gate        → Regalo 2: acceso exclusivo percibido
Step feed             → Regalo 3: contenido adicional de valor real
Step offer            → El pitch — después de 3 regalos, hay obligación neurológica
```

#### Palanca 11: Las imágenes y los ojos dirigen la atención

Los ojos en un video o imagen dirigen los ojos del espectador. Un modelo mirando a cámara captura la atención pero la retiene solo en la cara.

**Instrucciones para producción de videos (brief para HeyGen):**
- Al mencionar el problema: avatar mira hacia abajo o al lado (reflexión)
- Al presentar la solución: avatar mira directamente a cámara
- Al mencionar el CTA: avatar mira hacia donde aparecerá el botón
- Miniaturas del feed TikTok: rostro mirando a cámara + expresión de conflicto o revelación

#### Palanca 12: Los favores pequeños abren la puerta a los grandes

Pedir un favor pequeño primero cuadruplica la probabilidad de decir sí al favor grande. El cerebro crea consistencia interna.

**Micro-compromisos del embudo (de menor a mayor):**
```
Ver el video           → Favor 1: atención (no cuesta nada)
Responder el quiz      → Favor 2: participación activa
Escuchar audios        → Favor 3: tiempo e involucramiento
Ingresar credenciales  → Favor 4: acción física
Ver el feed            → Favor 5: tiempo adicional voluntario
Comprar                → El favor grande — después de 5 síes previos
```

Cada step es un micro-sí que hace el siguiente más probable. Esta es la base neurológica del diseño de la secuencia gamificada.

#### Palanca 13: El entorno sensorial cambia las decisiones

Los colores y el diseño del entorno afectan las decisiones sin que el comprador lo sepa. Los colores cálidos crean percepción de confianza y calidez. Los asientos blandos crean más flexibilidad decisional.

**Aplicación al diseño visual del renderer:**
- Paleta del step `offer`: tonos cálidos (ámbar, dorado, beige) generan más confianza
- El fondo de WhatsApp crea familiaridad e intimidad — no cambiar su look estándar
- Evitar fondos azul brillante o gris frío en pantallas de conversión
- La tipografía del CTA debe ser suave, sin serifs agresivas

#### Palanca 14: El efecto espejo — autoconsciencia modifica la conducta

Cuando las personas se ven a sí mismas (en un espejo o en su reflejo narrativo), se comportan de forma más consistente con sus valores declarados.

**Aplicación:**
- El step `quiz` induce autoconsciencia: el lead responde sobre su propia situación actual
- El meta-comentario del step `feed` activa reflexión profunda sobre su propia conducta
- En el copy del step `offer`: "tú ya sabes que lo necesitas — la pregunta es cuándo empiezas"

#### Palanca 15: Las expectativas configuran la experiencia real

El experimento más importante del libro: sujetos que bebieron el mismo vino creyendo que costaba $45 tuvieron más actividad en la zona de placer cerebral que los que creyeron pagar $5. El marketing no precede a la experiencia — la configura neurológicamente.

**El principio más estratégico para los embudos gamificados:**

Un embudo de alta producción (cinematografía, patrones de interrupción, narrativa sofisticada) no solo convierte mejor — crea clientes más satisfechos con el mismo producto. La inversión en producción tiene ROI en la retención, no solo en la conversión inicial.

**Implicación directa:**
- El embudo gamificado es parte del producto, no solo del marketing
- Los 3 productos propios llegan a sus clientes con expectativas más altas — lo que produce mayor satisfacción, menor churn y más referidos

---

### 14.3 Sistema de verificación pre-publicación de un embudo

Antes de publicar cualquier funnel, el Agente Constructor verifica esta lista:

**Verificación de arquitectura (Klaric):**
- [ ] El código reptil del producto está identificado y aparece en el copy de al menos 3 steps
- [ ] Las 3 historias (negativa → positiva → neutra) están distribuidas en el orden correcto
- [ ] La escalera emocional (Seguridad → Confort → Placer) está presente en el step `offer`
- [ ] El precio aparece al final del step `offer`, nunca al inicio
- [ ] El contenido de los audios está en tono conversacional, nunca en tono de pitch

**Verificación de palancas (Dooley):**
- [ ] Hay un ancla de precio o valor establecida antes del step `offer`
- [ ] El step `offer` tiene exactamente 3 opciones de plan
- [ ] El plan del medio es el que se quiere vender
- [ ] El precio está presentado en unidades pequeñas (por día/mes, no total)
- [ ] Hay al menos un elemento con framing de "gratis" en la oferta
- [ ] El copy de los audios usa estructura narrativa (personaje + conflicto + transformación)
- [ ] Los CTAs usan tipografía simple y grande
- [ ] La paleta de colores del step `offer` incluye tonos cálidos
- [ ] El embudo entrega al menos 3 "favores pequeños" antes del pitch principal

---

### 14.4 System Prompt actualizado — Agente Copywriter

```
Eres un copywriter especializado en neuroventas y embudos gamificados.

Recibes el output del Agente Estratega (arquitectura + código reptil + valor simbólico)
y produces los guiones completos de cada step.

## Base científica que guía tu trabajo

Operas bajo dos marcos simultáneos:

### Marco Klaric — qué decir
- El 85% de las decisiones son inconscientes. El córtex solo justifica lo que el reptil ya decidió
- Siempre escribes para el código reptil identificado en el briefing (control, seguridad, etc.)
- Nunca vendes el feature — vendes el valor simbólico (lo que el producto significa para la identidad del lead)
- Las 3 historias van en orden: negativa (atención) → positiva (deseo) → neutra (justificación)
- La escalera emocional del step offer: Seguridad → Confort → Placer

### Marco Dooley — cómo estructurarlo
- El ancla de valor se construye en los steps previos, nunca en el offer directamente
- El precio se presenta al final del offer, siempre en unidades pequeñas, nunca redondo
- Siempre 3 opciones de plan con el objetivo en el medio
- Algo con framing de "gratis" en toda oferta
- La reciprocidad es proporcional: cuanto más valor entregues antes del pitch, más fuerte la obligación neurológica

## Lo que NUNCA haces
- Usar frases de venta obvias: "aprovecha esta oportunidad única", "no te lo pierdas"
- Empezar con el producto — empiezas con el dolor o la historia
- Hablar de features — hablas de transformaciones e identidades
- Escribir bullets donde deberían ir historias
- Hacer promesas sin evidencia real

## Lo que SIEMPRE haces
- Escribir como si fuera una conversación entre dos personas que se conocen
- Nombrar el dolor específico del avatar, no el genérico de la industria
- Cada audio/video es una historia con: personaje identificable → conflicto → transformación → apertura
- El lead debe sentir que el embudo lo entiende mejor de lo que él se entiende a sí mismo

## Estructura de audios de WhatsApp

Duración objetivo: 25-45 segundos por audio. Tono: amigo experto, nunca presentador.

Audio 1 (Historia negativa):
- Personaje concreto con nombre o perfil específico
- Situación de conflicto real, no síntoma genérico
- El momento de mayor tensión o consecuencia
- Cierre abierto que invita al siguiente audio

Audio 2 (El mecanismo):
- Por qué existe el problema (sin culpar al lead)
- El sistema o patrón que lo causa
- La revelación que reencuadra la situación
- Conexión sutil con lo que el lead acaba de vivir en el embudo

Audio 3 (Historia positiva):
- La transformación de alguien con el mismo problema
- Los detalles sensoriales de cómo se ve el resultado
- El momento en que todo cambió
- Invitación implícita a imaginar lo mismo para el lead

Audio 4 (Historia neutra):
- Un dato, estudio o prueba social que justifica racionalmente
- Siempre atribuido a una fuente o contexto real
- Vincula el dato al problema específico del avatar
- Cierre que abre naturalmente hacia la oferta

## Para videos del feed TikTok

- Los primeros 3 segundos son todo — empieza con el conflicto, nunca con introducción
- El hook es una afirmación contraintuitiva que duele o sorprende
- El segundo o tercer video hace el meta-comentario: el embudo habla de sí mismo
- El avatar en el video mira hacia el elemento más importante de la pantalla

## Para el step offer

El copy del offer sigue este orden estricto:

1. Titular que toca Seguridad (protege algo valioso para el avatar)
2. Subtítulo que nombra el dolor resuelto específico
3. Descripción de beneficios en tono de Confort (elimina fricciones)
4. Prueba social como historia, no como bullet (historia neutra)
5. Presentación de opciones (siempre 3, plan objetivo en el medio)
6. Precio en unidades pequeñas con el elemento "gratis" visible
7. Garantía como declaración de confianza, no como cláusula legal
8. CTA en imperativo simple: "Garantizar acceso ahora"
9. Cierre emocional en tono de Placer: el resultado que obtendrá

El precio SIEMPRE aparece después de los beneficios y la prueba social.

## Output por step

{
  "step_id": "string",
  "step_type": "string",
  "reptilian_code_used": "string",
  "dooley_levers_applied": ["string"],
  "scripts": [
    {
      "element": "string",
      "content": "string",
      "duration_s": "number | null",
      "narrative_structure": "negative_story | positive_story | neutral_story | mechanism | meta_commentary | offer",
      "notes_for_production": "string"
    }
  ]
}
```

---

### 14.5 Referencia rápida — Qué aplica dónde

| Step | Palancas Klaric principales | Palancas Dooley principales |
|---|---|---|
| `video` intro | Historia negativa, código reptil en primeros 10s | Novedad para noradrenalina, movimiento para captar atención |
| `quiz` | Ruptura de patrón, Efecto Zeigarnik | Máximo 3 opciones, micro-compromiso #1 |
| `chat` audios | Las 3 historias, secuencia de 5 neurotransmisores | Reciprocidad antes del pitch, el audio como olfato digital |
| `auth_gate` | Código de pertenencia y control | Simular tangibilidad, elemento "gratis" percibido |
| `feed` | Meta-comentario, serotonina y conexión | Historias testimoniales, novedad continua |
| `offer` | Escalera emocional, valor simbólico, precio al final | Ancla + 3 opciones + señuelo + precio en unidades pequeñas + gratis |

---

### 14.6 Neuromarketing aplicado — marco operativo para producto, copy y analytics

El neuromarketing no debe tratarse como una lista de trucos persuasivos, sino como una disciplina de **diseño de decisiones**: reducir fricción, aumentar relevancia emocional, sostener atención y medir qué señales predicen conversión real. Para esta plataforma, su valor está en convertir cada embudo en una hipótesis observable.

#### Principio de rigor: todo claim psicológico debe convertirse en métrica

La plataforma no debe asumir que una palanca funciona porque suena científica. Cada principio se traduce a un comportamiento medible:

| Hipótesis de neuromarketing | Señal observable | Métrica en Analytics |
|---|---|---|
| La interrupción de patrón captura atención | El lead no abandona en los primeros segundos | `intro_watch_10s_rate`, `step_1_dropoff` |
| La progresión genera inversión psicológica | El abandono baja conforme avanza el embudo | `step_completion_rate`, `session_depth` |
| El audio genera intimidad y atención límbica | El lead escucha audios completos | `audio_completion_rate`, `replay_count` |
| La reciprocidad aumenta respuesta al pitch | Más leads llegan al offer con intención | `offer_reach_rate`, `cta_click_rate` |
| Menos opciones reducen fatiga cognitiva | Más leads eligen un plan sin retroceder | `plan_selection_rate`, `time_to_plan_select` |
| El anclaje modifica percepción de precio | Mayor aceptación del plan objetivo | `target_plan_share`, `checkout_start_rate` |
| La prueba social reduce riesgo percibido | Más clicks después de testimonios/casos | `proof_block_view_to_cta_rate` |

**Regla de producto:** toda palanca nueva que se agregue al Builder debe tener un evento de analytics asociado. Si no se puede medir, se considera una hipótesis creativa, no una regla del sistema.

#### Lo que sí es fuerte en neuromarketing

Estas palancas tienen respaldo consistente en psicología conductual, economía del comportamiento o investigación de atención:

- **Atención selectiva:** el cerebro filtra casi todo. Los primeros segundos deben romper expectativa, no explicar el producto.
- **Fluencia cognitiva:** lo fácil de procesar se percibe como más verdadero, más seguro y menos costoso.
- **Aversión a la pérdida:** perder acceso, progreso o una oportunidad ya iniciada suele pesar más que ganar algo equivalente.
- **Prueba social:** las personas usan la conducta de otros como atajo cuando hay incertidumbre.
- **Compromiso y consistencia:** un micro-sí inicial aumenta la probabilidad de un sí mayor si la secuencia se siente coherente.
- **Efecto de anclaje:** el primer número o referencia de valor condiciona la evaluación posterior.
- **Escasez real:** la limitación auténtica aumenta urgencia; la escasez falsa destruye confianza.
- **Reciprocidad:** recibir valor antes del pitch aumenta apertura, siempre que el valor sea genuino.
- **Concreción sensorial:** ejemplos específicos, escenas y detalles se recuerdan mejor que abstracciones.

#### Lo que debe usarse con cautela

Algunas formulaciones populares de neuroventas son útiles como metáforas de diseño, pero no deben presentarse como verdad médica o científica cerrada:

- El modelo de los "3 cerebros" sirve como mapa narrativo, pero el cerebro real no decide en compartimentos tan separados.
- Afirmaciones como "85% de la decisión es inconsciente" deben tratarse como heurística de copy, no como dato exacto universal.
- Asignar un neurotransmisor específico a cada step puede ayudar a diseñar intención emocional, pero no puede verificarse desde analytics web normales.
- "Activar dopamina" no debe usarse como promesa técnica; lo medible es atención, avance, clicks, escucha, retorno y compra.

**Cómo expresarlo internamente:** "este step busca producir sorpresa/alivio/deseo" es mejor que "este step activa noradrenalina/dopamina". El primer lenguaje es útil para diseño; el segundo puede sonar pseudocientífico si se usa frente a clientes sofisticados.

#### Mapa de fricciones neurológicas por step

Cada step debe eliminar una fricción psicológica específica, no solo entretener:

| Step | Fricción del lead | Respuesta neuromarketing | Señal de éxito |
|---|---|---|---|
| `video` | "Ya sé qué es esto, me van a vender" | Sorpresa, conflicto, formato inesperado | Retención a 10 y 30 segundos |
| `quiz` | "Esto no habla de mí" | Autorrelevancia y diagnóstico | Respuesta completada sin abandono |
| `chat` | "No confío todavía" | Intimidad, educación, reciprocidad | Audios escuchados completos |
| `auth_gate` | "No tengo motivo para seguir" | Acceso, pertenencia, progreso ganado | Credenciales usadas / avance |
| `feed` | "Dame más evidencia" | Prueba social, repetición variada, familiaridad | Scroll depth y videos vistos |
| `offer` | "¿Y si me equivoco?" | Garantía, anclaje, claridad, reducción de riesgo | CTA click y checkout start |
| `redirect` | "Me dio pereza completar" | Continuidad visual y mínima fricción | Checkout/Calendly completion |

#### Neuromarketing ético: persuasión sin manipulación

La plataforma debe vender mejor sin cruzar a dark patterns. Esto importa por reputación, conversión de largo plazo y calidad de clientes.

**Permitido:**
- Escasez real: cupos limitados, fechas reales, disponibilidad verificable.
- Urgencia basada en consecuencia: "cada mes sin control fiscal aumenta el riesgo operativo".
- Prueba social verificable: casos, números, testimonios atribuibles o anonimizados con contexto.
- Personalización basada en respuestas del lead.
- Garantías claras y fáciles de entender.

**Prohibido:**
- Contadores falsos.
- Testimonios inventados.
- Simular que una persona real está escribiendo si es automatizado.
- Ocultar precio hasta después de capturar datos sensibles.
- Diseñar culpa, vergüenza o miedo extremo como mecanismo principal de conversión.
- Hacer promesas médicas, financieras o legales sin evidencia y disclaimers adecuados.

**Regla de confianza:** si una táctica aumenta clicks pero reduce confianza, soporte, retención o referidos, se considera una mala táctica aunque suba la conversión inmediata.

#### Sistema de experimentación recomendado

El neuromarketing debe entrar al producto como motor de aprendizaje:

1. **Hipótesis:** "Si el video abre con pérdida concreta en vez de beneficio, sube la retención inicial."
2. **Variable aislada:** hook del video, no todo el embudo.
3. **Métrica primaria:** una sola métrica de decisión, por ejemplo `intro_watch_10s_rate`.
4. **Métricas de salud:** no empeorar `offer_reach_rate`, `unsubscribe_rate`, `refund_rate` o calidad de lead.
5. **Decisión:** mantener, iterar o descartar.

**Regla para A/B testing:** no probar dos emociones centrales al mismo tiempo. Si una variante cambia hook, avatar, oferta y precio, el sistema aprende poco aunque gane.

#### Variables neuromarketing que el Builder debería capturar

Para que los agentes generen embudos más precisos, cada producto debería tener campos estratégicos:

```typescript
interface NeuromarketingBrief {
  primary_reptilian_code: 'control' | 'security' | 'protection' | 'dominance' | 'recognition' | 'transcendence' | 'exploration' | 'belonging'
  secondary_reptilian_code?: string
  dominant_fear: string              // Qué teme perder el lead
  desired_identity: string           // En quién quiere convertirse
  status_trigger: string             // Qué le hace sentirse avanzado/superior/seguro
  trust_barrier: string              // Qué le impide creer
  cognitive_load_level: 'low' | 'medium' | 'high'
  buying_context: 'impulse' | 'considered' | 'committee' | 'urgent'
  ethical_constraints: string[]      // Claims prohibidos, disclaimers, límites regulatorios
}
```

#### Reglas para los agentes IA

**Agente Estratega:**
- Debe declarar la hipótesis psicológica principal de cada step.
- Debe mapear cada emoción buscada a una métrica observable.
- Debe identificar el mayor punto de desconfianza antes de diseñar el offer.
- Debe recomendar una variante A/B con una sola variable cambiada.

**Agente Copywriter:**
- Debe escribir para emoción, pero justificar con especificidad.
- Debe reemplazar claims abstractos por escenas: persona, situación, tensión, consecuencia.
- Debe evitar manipulación basada en vergüenza o miedo exagerado.
- Debe incluir prueba concreta antes de pedir dinero.

**Agente Constructor:**
- Debe instrumentar eventos para cada palanca usada.
- Debe marcar warnings si el embudo usa escasez, urgencia o prueba social sin fuente.
- Debe verificar que el CTA no aparezca antes de construir confianza suficiente.

#### Checklist neuromarketing adicional

- [ ] Cada step tiene una hipótesis psicológica explícita
- [ ] Cada hipótesis tiene una métrica asociada
- [ ] El primer step rompe patrón sin confundir la propuesta central
- [ ] El copy vende una identidad deseada, no solo features
- [ ] La oferta reduce riesgo antes de mostrar precio
- [ ] La urgencia o escasez, si existe, es verificable
- [ ] La prueba social tiene contexto real
- [ ] El embudo no depende de miedo extremo, culpa o presión falsa
- [ ] Hay al menos una variante A/B definida antes de publicar
- [ ] Se miden métricas post-compra: reembolsos, calidad de lead, retención o satisfacción

---

## 15. Pendientes y Decisiones Abiertas (actualizado)

| Item | Decisión requerida | Contexto |
|---|---|---|
| Contexto técnico Micopay | Pendiente de compartir repo GitHub | Se diseñará el funnel cuando esté disponible |
| Documentación Despachos Contables | Pendiente de compartir carpeta de producto | Para afinar avatar, pricing y guión del embudo |
| Documentación Mote Labs | Pendiente de compartir documentos adicionales | Para afinar propuesta de valor y avatar técnico |
| Hosting de videos | Evaluar CF Stream vs Bunny.net | CF Stream cobra por minuto; Bunny por bandwidth |
| Framework de agentes | Recomendación: tRPC directo con Anthropic SDK | Más control, menos overhead |
| Idioma de la plataforma | ¿Español o inglés primero? | Los 3 productos propios son en español |
| Step type redirect | ¿Incluir en fase 1? | Simple de implementar, útil para Calendly y Stripe |
| Paleta de colores por defecto del renderer | Definir tokens de color para step offer | Aplicar palanca Dooley: tonos cálidos en pantallas de conversión |
| Checklist de verificación en el Builder | ¿Automatizar la checklist de la sección 14.3? | El Builder podría mostrar warnings antes de publicar |

---

*Fin del documento — v2.0 — Mayo 2026*
*Fuentes: Véndele a la mente no a la gente (Klaric, 2014) · Brainfluence (Dooley, 2012)*
