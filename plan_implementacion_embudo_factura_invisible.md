# Plan de Implementación — Embudo Gamificado para Factura Invisible

> Documento para entregar a Claude/Codex como guía de implementación del primer embudo comercial de Factura Invisible.
> Fuente principal: `reporte_producto.md`
> Objetivo: crear un embudo de diagnóstico/demo consultiva, sin precios.

---

## 1. Contexto del producto

**Factura Invisible** es un sistema Zero-UI de enrutamiento y trazabilidad de facturas CFDI 4.0 para despachos contables mexicanos.

El asesor no opera una app diariamente. Reenvía al sistema un correo que contiene CFDI XML/PDF; el sistema parsea el XML, identifica el RFC receptor, encuentra el cliente correspondiente, reenvía la factura al cliente final, guarda evidencia completa y rastrea respuestas.

### Capacidades reales del producto

- Recepción de correos por Mailgun webhook.
- Parsing de CFDI 4.0 desde XML.
- Ruteo automático por RFC receptor.
- Envío automático al cliente final.
- Tracking de respuestas con VERP.
- Buzón consolidado por sociedad emisora.
- Exportación de correos `.eml` en ZIP.
- Multi-despacho, multi-asesor y multi-sociedad.
- Panel Streamlit para administración, historial, clientes, asesores y sociedades.
- Auditoría con UUID CFDI, RFCs, monto, hash SHA-256, timestamps, estado, IDs de Mailgun y adjuntos.
- Seguridad de webhook con HMAC, anti-replay y límites de adjuntos.

### Lo que NO se debe prometer

- No valida CFDI contra SAT.
- No timbra facturas.
- No descarga CFDI del SAT.
- No hace contabilidad.
- No genera pólizas.
- No hace conciliación bancaria.
- No cobra ni gestiona cobranza.
- No reemplaza Contpaqi, Aspel, Bind, Alegra, QuickBooks ni ERP contable.

Posicionamiento correcto: **complemento operativo y de trazabilidad**, no software contable completo.

---

## 2. Objetivo del embudo

Crear un embudo gamificado para convertir despachos contables mexicanos en leads calificados para una demo o diagnóstico consultivo.

No se mostrarán precios porque el pricing está pendiente de negociación con el socio y puede depender del tamaño del despacho, número de asesores, volumen de CFDIs, sociedades/dominios y setup requerido.

### CTA principal

Usar uno de estos CTA:

- "Solicitar diagnóstico de trazabilidad CFDI"
- "Revisar mi flujo actual de facturas"
- "Agendar demo para mi despacho"

Recomendación: usar **"Solicitar diagnóstico de trazabilidad CFDI"** porque vende valor consultivo, no una demo genérica.

### Conversión final esperada

Capturar datos del despacho y entregar el lead a Eric o a su socio con contexto:

- Nombre.
- Email.
- WhatsApp.
- Nombre del despacho.
- Número aproximado de clientes activos.
- Número de asesores.
- Cómo reciben y reenvían CFDIs hoy.
- Si manejan varias sociedades/dominios.
- Dolor principal seleccionado.
- Urgencia percibida.

---

## 3. Avatar principal

Dueño, socio o gerente operativo de un despacho contable mexicano.

### Perfil

- 10 a 100+ clientes activos.
- 2 o más asesores.
- Recibe CFDIs de proveedores/clientes por correo.
- Reenvía manualmente facturas a clientes finales.
- Usa algún sistema contable, Excel, Gmail/Outlook y procesos internos.
- No quiere migrar de ERP ni cambiar la forma de trabajar de sus asesores.
- Le preocupa la Reforma Fiscal 2026, materialidad, auditorías y evidencia.

### Dolor visible

"Mis asesores pierden tiempo reenviando facturas y buscando a qué cliente corresponde cada CFDI."

### Dolor real

"No tengo control ni evidencia completa de qué factura llegó, quién la mandó, a qué cliente se entregó, cuándo se entregó y si el cliente respondió."

### Código reptil

**Control + Seguridad**

El comprador no compra automatización. Compra:

- Control sobre una operación repetitiva.
- Seguridad ante auditoría.
- Menos dependencia de memoria humana.
- Tranquilidad de que cada CFDI deja rastro.
- Capacidad de escalar sin contratar más personal operativo.

---

## 4. Promesa central

Convertir el reenvío manual de CFDIs en una cadena automática, auditable y trazable.

### Frase base

"Tu asesor reenvía un correo. Factura Invisible identifica el RFC, entrega la factura al cliente correcto y guarda evidencia completa de todo el recorrido."

### Frase emocional

"Que ninguna factura dependa de que alguien se acuerde, la busque o la reenvíe bien."

### Frase de auditoría

"Cuando alguien pregunte qué pasó con una factura, no buscas en correos: muestras la cadena de custodia."

---

## 5. Arquitectura recomendada del embudo

Usar un embudo de diagnóstico narrativo, sin precio, orientado a demo consultiva.

### Step 1 — `video`

**Objetivo:** romper patrón y activar miedo operativo/fiscal.

Hook recomendado:

"Si mañana un cliente te pide demostrar qué pasó con una factura específica, ¿tu despacho puede responder en 2 minutos?"

Contenido:

- No abrir hablando del software.
- Abrir con una situación de tensión: factura perdida, cliente molesto, auditoría o requerimiento.
- Mostrar que el problema no es "mandar correos", sino no tener trazabilidad.
- Cierre: "Antes de mostrarte una solución, revisemos cómo opera hoy tu despacho."

Métrica principal:

- `intro_watch_10s_rate`
- `video_completion_rate`

---

### Step 2 — `quiz`

**Objetivo:** diagnóstico y autorrelevancia.

Máximo 5 preguntas, cada una con 3 opciones.

Preguntas sugeridas:

1. ¿Cuántos clientes activos atiende tu despacho?
   - Menos de 20
   - 20 a 100
   - Más de 100

2. ¿Cuántos asesores participan en el manejo de facturas?
   - 1
   - 2 a 5
   - Más de 5

3. ¿Cómo se reenvían hoy los CFDIs a los clientes?
   - Manualmente por correo/WhatsApp
   - Con reglas o carpetas, pero revisión manual
   - Con un sistema, aunque no deja evidencia completa

4. Si un cliente responde sobre una factura, ¿dónde queda esa conversación?
   - En el correo del asesor
   - En varios hilos/correos
   - En un buzón centralizado

5. ¿Qué te preocupa más?
   - Errores y facturas mal enviadas
   - No tener evidencia ante auditoría
   - Que el equipo no pueda escalar más clientes

Resultado del quiz:

- Mostrar un diagnóstico breve, no una calificación larga.
- Ejemplo: "Tu riesgo principal parece ser trazabilidad operativa: el proceso funciona mientras todos recuerdan qué hicieron."

Métrica principal:

- `quiz_completion_rate`
- `dominant_pain_selected`

---

### Step 3 — `chat`

**Objetivo:** entregar educación, construir confianza y explicar el mecanismo con tono conversacional.

Formato:

- Simulación de WhatsApp.
- 4 audios o mensajes cortos.
- Tono: socio experto, no vendedor.

#### Audio 1 — Historia negativa

Historia de un despacho que juraba tener todo bajo control hasta que un cliente pidió evidencia de una factura específica.

Idea:

"El problema no fue que la factura no existiera. El problema fue que nadie podía demostrar rápido quién la recibió, cuándo se envió y qué respondió el cliente."

#### Audio 2 — Mecanismo

Explicar por qué el problema ocurre:

- El correo no fue diseñado como sistema de trazabilidad.
- Cada asesor guarda parte de la historia en su bandeja.
- El XML contiene la verdad fiscal, pero casi nadie lo usa para rutear automáticamente.

#### Audio 3 — Historia positiva

Mostrar la transformación:

- El asesor solo reenvía el correo.
- El sistema lee el XML.
- Detecta RFC receptor.
- Envía al cliente correcto.
- Guarda hash, UUID, timestamps y adjuntos.
- Si el cliente responde, el hilo se conserva.

#### Audio 4 — Historia neutra / prueba lógica

Sin prometer validación SAT. Hablar de evidencia:

"Factura Invisible no reemplaza tu sistema contable. Se sienta antes: en el momento donde la factura llega por correo y todavía puede perderse, duplicarse o mandarse mal."

Métrica principal:

- `audio_completion_rate`
- `chat_step_completion_rate`

---

### Step 4 — `auth_gate` o mini acceso

**Objetivo:** crear sensación de diagnóstico privado.

Pantalla:

"Tu flujo actual ya tiene un diagnóstico preliminar."

Acción:

Pedir nombre, email, WhatsApp y nombre del despacho para "generar el resumen".

No pedir demasiados datos todavía.

Métrica principal:

- `lead_capture_rate`

---

### Step 5 — `feed`

**Objetivo:** mostrar pruebas/microdemos en formato digerible.

Usar 3 a 5 piezas tipo feed vertical.

Videos sugeridos:

1. "El asesor no abre otra app"
   - Mostrar: Gmail/Outlook → forward → sistema procesa.

2. "El XML decide el destino"
   - Mostrar: RFC receptor → cliente correcto.

3. "La respuesta no se pierde"
   - Mostrar: Reply-To VERP → respuesta ligada al envío.

4. "Evidencia exportable"
   - Mostrar: buzón → descarga `.eml` ZIP.

5. "No reemplaza tu ERP"
   - Mostrar: Contpaqi/Aspel/Excel siguen existiendo; Factura Invisible cubre el flujo de correo y evidencia.

Métrica principal:

- `feed_video_completion_rate`
- `feed_scroll_depth`

---

### Step 6 — `offer` sin precio

**Objetivo:** convertir a diagnóstico/demo.

No hablar de planes ni precios.

Estructura:

1. Titular de seguridad:
   - "Descubre si tu despacho puede tener trazabilidad automática de CFDIs sin cambiar su sistema contable."

2. Beneficios:
   - Menos reenvío manual.
   - Menos riesgo de facturas perdidas.
   - Evidencia por factura.
   - Respuestas del cliente ligadas al envío.
   - Operación familiar por correo.

3. Qué incluye el diagnóstico:
   - Revisión de flujo actual.
   - Mapa de riesgo operativo.
   - Estimación de automatización posible.
   - Recomendación de implementación.

4. CTA:
   - "Solicitar diagnóstico de trazabilidad CFDI"

5. Nota:
   - "Sin migrar tu ERP. Sin obligar a tus clientes a usar otra app."

Métrica principal:

- `cta_click_rate`
- `diagnostic_request_rate`

---

### Step 7 — `redirect`

Enviar a:

- Calendly.
- WhatsApp.
- Formulario interno.
- CRM.

Si todavía no existe CRM, usar un formulario simple que mande email/WhatsApp al socio con resumen del diagnóstico.

---

## 6. Copy base por etapa

### Hook principal

"Tu despacho no pierde facturas por falta de talento. Las pierde porque el correo nunca fue diseñado para ser una cadena de custodia."

### Dolor

"Cada factura pasa por manos, bandejas, reenvíos y respuestas. Mientras todo sale bien, nadie lo nota. El problema aparece cuando alguien pregunta: ¿quién la recibió, cuándo se mandó, a qué cliente llegó y dónde está la respuesta?"

### Mecanismo

"Factura Invisible toma el punto exacto donde hoy nace el desorden: el correo con XML/PDF. Lee el CFDI, identifica el RFC receptor, enruta al cliente correcto y guarda evidencia de cada paso."

### Diferenciador

"No le pide al asesor que aprenda otra app. Le permite seguir trabajando desde su correo."

### Objeción ERP

"No reemplaza tu sistema contable. Lo protege desde antes, en el flujo donde las facturas llegan, se reenvían y se pierden."

### CTA

"Solicitar diagnóstico de trazabilidad CFDI"

---

## 7. Datos que debe capturar el embudo

```typescript
interface FacturaInvisibleLead {
  name: string
  email: string
  whatsapp: string
  despacho_name: string
  active_clients_range: 'less_20' | '20_100' | 'more_100'
  advisors_range: '1' | '2_5' | 'more_5'
  current_cfdi_flow: 'manual_email_whatsapp' | 'rules_folders_manual_review' | 'system_without_full_traceability'
  reply_tracking: 'advisor_inbox' | 'multiple_threads' | 'centralized_mailbox'
  primary_pain: 'wrong_or_lost_invoices' | 'audit_evidence' | 'scaling_operations'
  handles_multiple_sociedades: boolean
  notes?: string
}
```

---

## 8. Lead handoff para Eric/socio

Al terminar el embudo, generar un resumen automático:

```text
Nuevo lead Factura Invisible

Despacho: {{despacho_name}}
Contacto: {{name}}
WhatsApp: {{whatsapp}}
Email: {{email}}

Tamaño:
- Clientes activos: {{active_clients_range}}
- Asesores: {{advisors_range}}
- Varias sociedades: {{handles_multiple_sociedades}}

Flujo actual:
- CFDIs: {{current_cfdi_flow}}
- Respuestas: {{reply_tracking}}

Dolor principal:
{{primary_pain}}

Lectura:
Este despacho parece tener riesgo de {{risk_type}}.
Recomendación: demo enfocada en {{demo_focus}}.
```

Mapeo sugerido:

- `audit_evidence` → demo enfocada en cadena de custodia, hash, `.eml`, historial.
- `wrong_or_lost_invoices` → demo enfocada en ruteo por RFC y confirmación consolidada.
- `scaling_operations` → demo enfocada en multi-asesor, importación masiva y dashboard.

---

## 9. Assets necesarios

Mínimos para primera versión:

- Screenshot del dashboard Mission Control.
- Screenshot del historial/envíos.
- Screenshot del buzón.
- Screenshot de importación Excel/CSV.
- Mini video o mockup del flujo: correo → forward → cliente detectado → envío.

Si no hay screenshots:

- Crear mockups fieles basados en el reporte, sin inventar features.
- Marcar como "demo visual" o "simulación de flujo".

---

## 10. Eventos de analytics

Instrumentar al menos:

```typescript
type FunnelEvent =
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
```

Propiedades útiles:

```typescript
{
  funnel_id: string
  session_id: string
  step_id: string
  answer_key?: string
  primary_pain?: string
  clients_range?: string
  advisors_range?: string
  source?: string
}
```

---

## 11. Reglas de tono

- Hablar como experto operativo/fiscal, no como vendedor de SaaS genérico.
- Evitar hype de IA.
- Evitar promesas de validación SAT.
- Evitar decir "automatiza toda tu contabilidad".
- Usar frases concretas: factura, XML, RFC, cliente, asesor, evidencia, correo, respuesta.
- El miedo debe ser profesional, no exagerado.
- El mensaje central: control, trazabilidad, evidencia y menos trabajo manual.

---

## 12. Entregables esperados de Claude

Pedir a Claude que entregue:

1. Arquitectura final del embudo en steps.
2. JSON del funnel compatible con la plataforma.
3. Guiones de cada step:
   - Video intro.
   - Quiz.
   - Chat/audios.
   - Feed/microdemos.
   - Offer sin precio.
4. Copy del formulario de diagnóstico.
5. Resumen automático para handoff al socio.
6. Lista de assets necesarios.
7. Eventos de analytics.
8. Variante A/B inicial.

---

## 13. Variante A/B recomendada

Probar solo el hook del primer video.

### Variante A — Auditoría

"Si mañana un cliente te pide demostrar qué pasó con una factura específica, ¿tu despacho puede responder en 2 minutos?"

### Variante B — Operación

"Tus asesores no deberían perder horas reenviando CFDIs que un XML ya sabe a qué cliente pertenecen."

Métrica de decisión:

- `intro_video_10s`
- `quiz_started`

Hipótesis:

- Variante A atraerá más a socios/dueños preocupados por riesgo.
- Variante B atraerá más a gerentes operativos preocupados por eficiencia.

---

## 14. Prompt sugerido para Claude

```text
Usa el documento `reporte_producto.md` y este plan para crear el primer embudo gamificado de Factura Invisible.

No incluyas precios, planes ni compra directa. El objetivo es diagnóstico/demo consultiva.

El producto es una capa Zero-UI de enrutamiento y trazabilidad de CFDI 4.0 para despachos contables mexicanos. No es un ERP, no timbra, no valida SAT, no hace contabilidad y no reemplaza Contpaqi/Aspel/etc.

Diseña:
1. Arquitectura de steps.
2. JSON del funnel.
3. Guiones completos por step.
4. Copy del formulario de diagnóstico.
5. Handoff summary para que Eric o su socio contacten al lead.
6. Eventos de analytics.
7. Variante A/B inicial.

Código reptil: Control + Seguridad.
CTA principal: "Solicitar diagnóstico de trazabilidad CFDI".
Tono: experto, sobrio, consultivo, cero hype.
```

