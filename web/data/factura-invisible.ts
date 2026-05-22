import { Funnel } from '@/lib/funnel/types'

const facturaInvisibleFunnel: Funnel = {
  id: 'fnl_factura_invisible_v1',
  org_id: 'org_factura_invisible',
  slug: 'diagnostico-cfdi',
  name: 'Embudo Factura Invisible — Diagnóstico CFDI v1',
  description: 'Embudo de diagnóstico consultivo para despachos contables mexicanos. Sin precio.',
  version: 1,
  published: true,
  entry_step_id: 'step_intro_video',
  settings: {
    theme: {
      primary_color: '#f59e0b',
      font_family: 'Inter, sans-serif',
      background: 'dark',
    },
    tracking: {},
    lead_capture: {
      required_fields: ['name', 'email', 'phone'],
      trigger_step_id: 'step_auth_gate',
    },
    completion: {
      show_offer: true,
    },
  },
  steps: [
    // ─────────────────────────────────────────
    // STEP 1: Video intro — romper patrón
    // ─────────────────────────────────────────
    {
      id: 'step_intro_video',
      type: 'video',
      config: {
        content_id: 'vid_intro_cfdi',
        // src_url: '/content/intro.mp4',  // descomentar cuando esté el video
        autoplay: true,
        muted: false,
        show_controls: false,
        skip_after_seconds: 15,
        transition: 'manual',
        overlay_cta: {
          text: 'Ver mi diagnóstico →',
          appears_at: 45,
        },
      },
      on_complete: { next: 'step_quiz_1' },
    },

    // ─────────────────────────────────────────
    // STEP 2: Quiz — diagnóstico y autorrelevancia
    // ─────────────────────────────────────────
    {
      id: 'step_quiz_1',
      type: 'quiz',
      config: {
        question: '¿Cuántos clientes activos atiende tu despacho?',
        options: [
          { id: 'less_20', text: 'Menos de 20' },
          { id: '20_100', text: '20 a 100' },
          { id: 'more_100', text: 'Más de 100' },
        ],
        show_pattern_interrupt: false,
      },
      on_complete: { next: 'step_quiz_2' },
    },
    {
      id: 'step_quiz_2',
      type: 'quiz',
      config: {
        question: '¿Cuántos asesores participan en el manejo de facturas?',
        options: [
          { id: '1', text: '1 (solo yo)' },
          { id: '2_5', text: '2 a 5 asesores' },
          { id: 'more_5', text: 'Más de 5' },
        ],
        show_pattern_interrupt: false,
      },
      on_complete: { next: 'step_quiz_3' },
    },
    {
      id: 'step_quiz_3',
      type: 'quiz',
      config: {
        question: '¿Cómo se reenvían hoy los CFDIs a los clientes?',
        options: [
          { id: 'manual_email_whatsapp', text: 'Manualmente por correo o WhatsApp' },
          { id: 'rules_folders_manual_review', text: 'Con reglas o carpetas, pero revisión manual' },
          { id: 'system_without_full_traceability', text: 'Con un sistema, aunque no deja evidencia completa' },
        ],
        show_pattern_interrupt: false,
      },
      on_complete: { next: 'step_quiz_4' },
    },
    {
      id: 'step_quiz_4',
      type: 'quiz',
      config: {
        question: 'Si un cliente responde sobre una factura, ¿dónde queda esa conversación?',
        options: [
          { id: 'advisor_inbox', text: 'En el correo del asesor' },
          { id: 'multiple_threads', text: 'En varios hilos o correos' },
          { id: 'centralized_mailbox', text: 'En un buzón centralizado' },
        ],
        show_pattern_interrupt: false,
      },
      on_complete: { next: 'step_quiz_5' },
    },
    {
      id: 'step_quiz_5',
      type: 'quiz',
      config: {
        question: '¿Qué te preocupa más en este momento?',
        options: [
          { id: 'wrong_or_lost_invoices', text: 'Errores y facturas mal enviadas' },
          { id: 'audit_evidence', text: 'No tener evidencia ante una auditoría' },
          { id: 'scaling_operations', text: 'Que el equipo no pueda escalar más clientes' },
        ],
        show_pattern_interrupt: false,
        diagnosis: {
          wrong_or_lost_invoices:
            'Tu riesgo principal es operativo: el proceso funciona mientras todos recuerdan qué hicieron. Un error silencioso puede costar un cliente.',
          audit_evidence:
            'Tu riesgo principal es fiscal: sin cadena de custodia por factura, una auditoría de materialidad puede ser imposible de defender en días.',
          scaling_operations:
            'Tu riesgo principal es de escala: el proceso manual tiene techo. Llega un punto donde contratar más personal no resuelve el problema.',
          default:
            'Tu despacho tiene riesgos de trazabilidad operativa que se vuelven visibles exactamente cuando más duele: en una auditoría o con un cliente molesto.',
        },
      },
      on_complete: { next: 'step_chat' },
    },

    // ─────────────────────────────────────────
    // STEP 3: Chat WhatsApp — 3 historias
    // ─────────────────────────────────────────
    {
      id: 'step_chat',
      type: 'chat',
      config: {
        interface: 'whatsapp',
        sender_name: 'Eric',
        sender_avatar: 'img_avatar_eric',
        sender_avatar_url: '/avatars/eric.jpg',
        advance_mode: 'after_last_message',
        messages: [
          {
            id: 'msg_typing_1',
            type: 'typing_indicator',
            duration_ms: 1800,
          },
          {
            id: 'msg_1',
            type: 'audio',
            content_id: 'aud_wa_01_historia_negativa',
            // src_url: '/audio/wa_01.mp3',
            transcript:
              'Mira, te voy a contar algo que le pasó a un despacho en Monterrey. Tenían todo bajo control, o eso creían. Un cliente importante pidió evidencia de una factura específica de tres meses atrás. No pedía el XML — pedía demostrar que llegó al correo correcto, cuándo se entregó y si el cliente respondió. Tardaron dos días buscando en las bandejas de tres asesores distintos. Al final encontraron el envío, pero el cliente ya había perdido la confianza.',
            delay_ms: 3000,
          },
          {
            id: 'msg_typing_2',
            type: 'typing_indicator',
            duration_ms: 1500,
          },
          {
            id: 'msg_2',
            type: 'audio',
            content_id: 'aud_wa_02_mecanismo',
            // src_url: '/audio/wa_02.mp3',
            transcript:
              'El problema no fue que la factura no existiera. El problema es que el correo no fue diseñado para ser una cadena de custodia. Cada asesor guarda parte de la historia en su bandeja. El XML tiene la verdad fiscal — RFC emisor, RFC receptor, UUID, monto, fecha — pero nadie lo usa para rutear automáticamente ni para generar evidencia del recorrido completo.',
            delay_ms: 3000,
          },
          {
            id: 'msg_typing_3',
            type: 'typing_indicator',
            duration_ms: 1500,
          },
          {
            id: 'msg_3',
            type: 'audio',
            content_id: 'aud_wa_03_historia_positiva',
            // src_url: '/audio/wa_03.mp3',
            transcript:
              'Ahora imagina esto: el asesor recibe una factura, la reenvía a un correo del sistema. En ese momento, el sistema lee el XML, detecta el RFC receptor, identifica al cliente correcto en la base de datos del despacho, entrega la factura al cliente final, y guarda hash SHA-256, UUID del CFDI, timestamps de recepción y entrega, y el ID de Mailgun. Si el cliente responde, esa respuesta queda ligada al envío original. Todo en un buzón consolidado por sociedad emisora.',
            delay_ms: 3000,
          },
          {
            id: 'msg_typing_4',
            type: 'typing_indicator',
            duration_ms: 1200,
          },
          {
            id: 'msg_4',
            type: 'audio',
            content_id: 'aud_wa_04_historia_neutra',
            // src_url: '/audio/wa_04.mp3',
            transcript:
              'Y lo más importante: esto no reemplaza tu sistema contable. No timbra, no valida contra el SAT, no genera pólizas. Se sienta antes — en el punto exacto donde la factura llega por correo y todavía puede perderse, duplicarse o mandarse al cliente equivocado. Contpaqi, Aspel, Excel: siguen ahí. Factura Invisible cubre el flujo que ningún ERP cubre.',
            delay_ms: 2500,
          },
          {
            id: 'msg_5',
            type: 'text',
            text: '¿Revisamos si esto aplica para tu despacho? 👇',
            delay_ms: 800,
          },
        ],
      },
      on_complete: { next: 'step_auth_gate' },
    },

    // ─────────────────────────────────────────
    // STEP 4: Auth Gate — captura de lead
    // ─────────────────────────────────────────
    {
      id: 'step_auth_gate',
      type: 'auth_gate',
      config: {
        headline: 'Tu diagnóstico de trazabilidad está listo',
        subheadline: 'Ingresa tus datos para generar el resumen y agendar el diagnóstico con nuestro equipo.',
        prefill_from_chat: false,
        capture_lead: true,
        cta_text: 'Ver mi diagnóstico →',
        transition_animation: 'unlock',
        fields: [
          { name: 'name', label: 'Tu nombre', type: 'text', placeholder: 'Ej. Carlos Ramírez' },
          { name: 'email', label: 'Tu email', type: 'email', placeholder: 'correo@despacho.com' },
          { name: 'whatsapp', label: 'WhatsApp', type: 'tel', placeholder: '+52 81 0000 0000' },
          { name: 'despacho_name', label: 'Nombre del despacho', type: 'text', placeholder: 'Ej. Contadores Ramírez & Asociados' },
        ],
      },
      on_complete: { next: 'step_feed' },
    },

    // ─────────────────────────────────────────
    // STEP 5: Feed — microdemos / evidencia
    // ─────────────────────────────────────────
    {
      id: 'step_feed',
      type: 'feed',
      config: {
        interface: 'tiktok',
        show_ui_chrome: true,
        swipe_to_advance: true,
        advance_after_posts: 2,
        posts: [
          {
            id: 'post_1',
            content_id: 'vid_demo_forward',
            // src_url: '/video/demo_forward.mp4',
            likes: '1.2K',
            comments: 84,
            username: 'facturainvisible',
            caption: 'El asesor reenvía un correo. El sistema hace todo lo demás. Sin apps nuevas. 📧→✅',
          },
          {
            id: 'post_2',
            content_id: 'vid_demo_rfc',
            // src_url: '/video/demo_rfc.mp4',
            likes: '987',
            comments: 61,
            username: 'facturainvisible',
            caption: 'El XML decide el destino. El RFC receptor identifica al cliente correcto automáticamente. 🔍',
          },
          {
            id: 'post_3',
            content_id: 'vid_demo_evidencia',
            // src_url: '/video/demo_evidencia.mp4',
            likes: '2.1K',
            comments: 143,
            username: 'facturainvisible',
            caption: 'Cadena de custodia completa: hash, UUID, timestamps, respuesta del cliente. Todo en un buzón. 🔒',
          },
          {
            id: 'post_4',
            content_id: 'vid_demo_erp',
            // src_url: '/video/demo_erp.mp4',
            likes: '756',
            comments: 48,
            username: 'facturainvisible',
            caption: 'No reemplaza tu ERP. Se sienta antes — donde la factura llega y todavía puede perderse. ⚡',
          },
        ],
      },
      on_complete: { next: 'step_offer' },
    },

    // ─────────────────────────────────────────
    // STEP 6: Offer — sin precio, CTA diagnóstico
    // ─────────────────────────────────────────
    {
      id: 'step_offer',
      type: 'offer',
      config: {
        show_time_spent: true,
        show_price: false,
        headline: 'Descubre si tu despacho puede tener trazabilidad automática de CFDIs sin cambiar su sistema contable.',
        subheadline: 'Solicita tu diagnóstico. Revisamos tu flujo actual y te mostramos qué tan lejos estás de tener control completo.',
        benefits: [
          'Menos reenvío manual — el asesor solo hace un forward',
          'Cada CFDI llega al cliente correcto, detectado por RFC',
          'Evidencia completa por factura: hash, UUID, timestamps, respuesta',
          'Respuestas del cliente ligadas al envío original',
          'Buzón consolidado por sociedad emisora, exportable en .eml ZIP',
          'Sin migrar tu ERP ni cambiar la forma de trabajar de tus asesores',
        ],
        diagnostic_items: [
          'Revisión de tu flujo actual de CFDIs',
          'Mapa de riesgo operativo y fiscal',
          'Estimación de automatización posible',
          'Recomendación de implementación para tu despacho',
        ],
        cta_text: 'Solicitar diagnóstico de trazabilidad CFDI',
        cta_url: 'https://wa.me/528100000000?text=Hola%2C+quiero+solicitar+mi+diagn%C3%B3stico+de+trazabilidad+CFDI',
        cta_type: 'whatsapp',
        pricing: {
          current: 0,
          currency: 'MXN',
        },
        guarantee: {
          days: 0,
          text: 'Sin migrar tu ERP. Sin obligar a tus clientes a usar otra app.',
        },
        social_proof: [
          {
            name: 'Despacho contable — CDMX, 45 clientes',
            text: 'Antes tardábamos dos días en rastrear una factura. Ahora en 30 segundos tenemos hash, UUID, a quién se envió y cuándo respondió el cliente.',
          },
          {
            name: 'Gerente operativo — Monterrey, 80+ clientes',
            text: 'Lo que me convenció fue que no tuve que cambiar nada. Mis asesores siguen trabajando desde su correo. El sistema corre en paralelo.',
          },
        ],
        faq: [
          {
            question: '¿Necesito migrar mi sistema contable (Contpaqi, Aspel, etc.)?',
            answer: 'No. Factura Invisible no reemplaza tu ERP ni tu sistema de timbrado. Se conecta al flujo de correo, que es donde las facturas llegan antes de entrar a cualquier sistema.',
          },
          {
            question: '¿Valida o timbra CFDIs contra el SAT?',
            answer: 'No. El sistema no se conecta al SAT, no timbra, no descarga XMLs del portal ni hace conciliación fiscal. Su función es enrutar, entregar y generar evidencia del recorrido.',
          },
          {
            question: '¿Mis asesores tienen que aprender una app nueva?',
            answer: 'No. El asesor solo reenvía el correo con la factura a una dirección del sistema. Todo lo demás ocurre automáticamente.',
          },
          {
            question: '¿Funciona con múltiples sociedades emisoras?',
            answer: 'Sí. El sistema soporta multi-sociedad, multi-asesor y multi-despacho. Cada sociedad tiene su propio buzón y dominio Mailgun.',
          },
        ],
      },
      on_complete: { next: 'step_redirect' },
    },

    // ─────────────────────────────────────────
    // STEP 7: Redirect — WhatsApp / Calendly
    // ─────────────────────────────────────────
    {
      id: 'step_redirect',
      type: 'redirect',
      config: {
        url: 'https://wa.me/528100000000?text=Hola%2C+quiero+solicitar+mi+diagn%C3%B3stico+de+trazabilidad+CFDI',
        delay_ms: 1500,
        open_in: 'same_tab',
      },
      on_complete: { next: null },
    },
  ],
}

export default facturaInvisibleFunnel
