import { Funnel } from '@/lib/funnel/types'

const negocifyFunnel: Funnel = {
  id: 'fnl_negocify_v1',
  org_id: 'org_negocify',
  slug: 'negocify',
  name: 'Negocify — Citas automáticas por WhatsApp',
  description: 'Embudo de demostración interactiva para negocios de servicio. Sin precio.',
  version: 1,
  published: true,
  entry_step_id: 'step_intro_video',
  settings: {
    theme: {
      primary_color: '#25D366',
      font_family: 'Inter, sans-serif',
      background: 'dark',
    },
    tracking: {},
    lead_capture: {
      required_fields: ['name', 'phone'],
      trigger_step_id: 'step_auth_gate',
    },
    completion: {
      show_offer: false,
    },
  },
  steps: [
    // ─────────────────────────────────────────
    // STEP 1: Video — el bot en acción
    // ─────────────────────────────────────────
    {
      id: 'step_intro_video',
      type: 'video',
      config: {
        content_id: 'vid_negocify_intro',
        // src_url: '/videos/negocify-demo.mp4',
        autoplay: true,
        muted: true,
        show_controls: false,
        skip_after_seconds: 15,
        transition: 'manual',
        overlay_cta: {
          text: 'Ver cómo lo haría con mi negocio →',
          appears_at: 10,
        },
      },
      on_complete: { next: 'step_chat' },
    },

    // ─────────────────────────────────────────
    // STEP 2: Chat — demo del bot en vivo
    // ─────────────────────────────────────────
    {
      id: 'step_chat',
      type: 'chat',
      config: {
        interface: 'whatsapp',
        sender_name: 'Bot de Barbería Demo 💈',
        sender_avatar: 'img_bot_negocify',
        // sender_avatar_url: '/avatars/negocify-bot.png',
        advance_mode: 'after_last_message',
        messages: [
          {
            id: 'msg_typing_1',
            type: 'typing_indicator',
            duration_ms: 800,
          },
          {
            id: 'msg_1',
            type: 'text',
            text: 'Hola! Bienvenido a Barbería Cortes Pro 💈',
            delay_ms: 0,
          },
          {
            id: 'msg_typing_2',
            type: 'typing_indicator',
            duration_ms: 1000,
          },
          {
            id: 'msg_2',
            type: 'text',
            text: '¿Qué servicio te interesa hoy?\n\n1️⃣ Corte clásico — $150\n2️⃣ Corte + barba — $220\n3️⃣ Afeitado — $100',
            delay_ms: 0,
          },
          {
            id: 'msg_typing_3',
            type: 'typing_indicator',
            duration_ms: 600,
          },
          {
            id: 'msg_3',
            type: 'text',
            text: 'Escribe el número del servicio 👇',
            delay_ms: 0,
          },
          {
            id: 'msg_typing_4',
            type: 'typing_indicator',
            duration_ms: 1500,
          },
          {
            id: 'msg_4',
            type: 'text',
            text: '✅ Corte clásico — $150 seleccionado.',
            delay_ms: 0,
          },
          {
            id: 'msg_typing_5',
            type: 'typing_indicator',
            duration_ms: 800,
          },
          {
            id: 'msg_5',
            type: 'text',
            text: '¿Para qué fecha y hora? Ej: "mañana a las 4pm"',
            delay_ms: 0,
          },
          {
            id: 'msg_typing_6',
            type: 'typing_indicator',
            duration_ms: 2000,
          },
          {
            id: 'msg_6',
            type: 'text',
            text: '📅 Lunes 26 de mayo a las 4:00pm — disponible ✓',
            delay_ms: 0,
          },
          {
            id: 'msg_typing_7',
            type: 'typing_indicator',
            duration_ms: 600,
          },
          {
            id: 'msg_7',
            type: 'text',
            text: '¿Cuál es tu nombre?',
            delay_ms: 0,
          },
          {
            id: 'msg_typing_8',
            type: 'typing_indicator',
            duration_ms: 1500,
          },
          {
            id: 'msg_8',
            type: 'text',
            text: '¡Listo Juan! Tu cita quedó confirmada 🎉\n\n📋 Corte clásico — $150\n📅 Lunes 26 mayo, 4:00pm\n📍 Barbería Cortes Pro',
            delay_ms: 0,
          },
          {
            id: 'msg_typing_9',
            type: 'typing_indicator',
            duration_ms: 800,
          },
          {
            id: 'msg_9',
            type: 'text',
            text: 'Te recuerdo automáticamente 1 hora antes por aquí mismo. 🔔',
            delay_ms: 0,
          },
        ],
      },
      on_complete: { next: 'step_quiz_negocio' },
    },

    // ─────────────────────────────────────────
    // STEP 3: Quizzes — calificación del lead
    // ─────────────────────────────────────────
    {
      id: 'step_quiz_negocio',
      type: 'quiz',
      config: {
        question: '¿Qué tipo de negocio tienes?',
        options: [
          { id: 'barberia', text: '💈 Barbería / Estética' },
          { id: 'spa', text: '💆 Spa / Masajes' },
          { id: 'clinica', text: '🏥 Clínica / Consultorio' },
          { id: 'otro', text: '🏪 Otro negocio de servicios' },
        ],
        show_pattern_interrupt: false,
      },
      on_complete: { next: 'step_quiz_citas' },
    },
    {
      id: 'step_quiz_citas',
      type: 'quiz',
      config: {
        question: '¿Cuántas citas manejas al mes aproximadamente?',
        options: [
          { id: 'pocas', text: 'Menos de 30' },
          { id: 'media', text: '30 a 80' },
          { id: 'muchas', text: 'Más de 80' },
        ],
        show_pattern_interrupt: false,
      },
      on_complete: { next: 'step_quiz_metodo' },
    },
    {
      id: 'step_quiz_metodo',
      type: 'quiz',
      config: {
        question: '¿Cómo coordinas tus citas hoy?',
        options: [
          { id: 'whatsapp_manual', text: 'WhatsApp manual — yo respondo todo' },
          { id: 'llamadas', text: 'Por llamadas telefónicas' },
          { id: 'otro_sistema', text: 'Ya tengo un sistema' },
        ],
        show_pattern_interrupt: false,
        diagnosis: {
          whatsapp_manual:
            'Ese tiempo lo puedes recuperar. Negocify hace exactamente eso — responder, confirmar y recordar — de forma automática, 24/7.',
          llamadas:
            'Tus clientes ya prefieren WhatsApp. Con Negocify agendan solos en segundos y tú recuperas horas de tu día.',
          otro_sistema:
            'Negocify funciona sobre WhatsApp nativo — sin que tus clientes descarguen nada ni tú cambies cómo trabajas.',
          default:
            'Negocify puede automatizar tu proceso de citas y devolverte tiempo para lo que importa.',
        },
      },
      on_complete: { next: 'step_offer' },
    },

    // ─────────────────────────────────────────
    // STEP 4: Offer — propuesta de valor sin precio
    // ─────────────────────────────────────────
    {
      id: 'step_offer',
      type: 'offer',
      config: {
        show_time_spent: true,
        show_price: false,
        headline: 'Tu negocio, automatizado en menos de 24 horas',
        subheadline:
          'Sin que tus clientes descarguen nada. Sin que tú toques el teléfono.',
        benefits: [
          'Tus clientes agendan solos en WhatsApp — el app que ya usan',
          'Recordatorios automáticos: menos cancelaciones de último minuto',
          'Tú ves todas las citas del día desde tu teléfono',
          'Configurado específicamente para tu negocio en 24 horas',
        ],
        cta_text: 'Que Raúl me contacte hoy',
        cta_url:
          'https://wa.me/528100000000?text=Hola+Ra%C3%BAl%2C+vi+la+demo+de+Negocify+y+quiero+saber+c%C3%B3mo+funcionar%C3%ADa+para+mi+negocio',
        cta_type: 'whatsapp',
        pricing: {
          current: 0,
          currency: 'MXN',
        },
        urgency: {
          type: 'units',
          units_remaining: 5,
          label: 'lugares Founders disponibles',
        },
        social_proof: [
          {
            name: 'Barbería El Clan — Monterrey',
            text: 'Antes perdía 2 horas al día en WhatsApp coordinando citas. Ahora el bot lo hace todo y yo me enfoco en cortar.',
          },
          {
            name: 'Spa Serenidad — CDMX',
            text: 'Lo que más me convenció fue que mis clientes no tuvieron que descargar nada. Agendan directo desde WhatsApp.',
          },
        ],
        faq: [
          {
            question: '¿Mis clientes tienen que descargar alguna app?',
            answer:
              'No. El bot funciona directo en WhatsApp — el app que tus clientes ya tienen instalado.',
          },
          {
            question: '¿Cuánto tiempo tarda en estar listo?',
            answer:
              'Menos de 24 horas. Raúl configura el bot con tus servicios, precios y horarios específicos.',
          },
          {
            question: '¿Funciona para cualquier tipo de negocio de servicios?',
            answer:
              'Sí — barberías, spas, clínicas, consultorios, restaurantes. Si tienes citas, Negocify las automatiza.',
          },
        ],
      },
      on_complete: { next: 'step_auth_gate' },
    },

    // ─────────────────────────────────────────
    // STEP 5: Auth Gate — captura WhatsApp
    // ─────────────────────────────────────────
    {
      id: 'step_auth_gate',
      type: 'auth_gate',
      config: {
        headline: 'Raúl revisa tu caso personalmente',
        subheadline:
          'Déjanos tu WhatsApp y te contacta hoy para mostrarte cómo quedaría Negocify con tu negocio específico.',
        prefill_from_chat: false,
        capture_lead: true,
        cta_text: 'Que Raúl me contacte →',
        transition_animation: 'unlock',
        fields: [
          {
            name: 'name',
            label: 'Tu nombre',
            type: 'text',
            placeholder: 'Ej. Carlos Méndez',
          },
          {
            name: 'whatsapp',
            label: 'Tu WhatsApp',
            type: 'tel',
            placeholder: '+52 55 0000 0000',
          },
          {
            name: 'negocio',
            label: 'Nombre de tu negocio',
            type: 'text',
            placeholder: 'Ej. Barbería Dos Tijeras',
          },
        ],
      },
      on_complete: { next: null },
    },
  ],
}

export default negocifyFunnel
