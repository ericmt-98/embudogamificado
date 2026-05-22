# Reporte de Producto — Factura Invisible

> Reporte derivado **solo del código** del repositorio (backend, panel, shared, docker-compose).
> Fecha: 2026-05-20 — versión observada: v1.3.1.

---

## 1. ¿Qué vendemos?

**Factura Invisible** es un sistema *Zero-UI* de enrutamiento y trazabilidad de facturas CFDI 4.0 para despachos contables mexicanos. El producto se compone de tres piezas que corren en Docker Compose:

- **Backend FastAPI** (`backend/main.py`) — recibe correos vía webhook de Mailgun, parsea CFDI, rutea y reenvía.
- **Panel Streamlit** (`panel/`) — administración de clientes, sociedades emisoras, asesores, usuarios y consulta de historial.
- **PostgreSQL 16** — base de datos persistente con auditoría completa de cada envío.

El usuario final (asesor) **no abre la app para operar**: simplemente reenvía el correo de su cliente al sistema y todo lo demás ocurre automáticamente. El panel existe para configuración y consulta, no para operación diaria.

### Lo que está construido y operable

| Capacidad | Ubicación en código |
|---|---|
| Ingesta de facturas por email (forward) | `backend/main.py` → `/webhook/mailgun` |
| Parsing nativo de CFDI 4.0 (XML) | `backend/cfdi_parser.py` |
| Ruteo determinístico por RFC | `shared/database.py` → `obtener_destino_por_rfcs` |
| Envío automático al cliente final | `enviar_email_mailgun` (Mailgun API) |
| Tracking de respuestas con VERP | `extraer_envio_id_de_verp` + `_procesar_respuesta_verp` |
| Buzón consolidado por sociedad emisora | `/buzon`, `/buzon/correos`, `/buzon/enviados` |
| Descarga de correos en formato `.eml` (ZIP) | `/buzon/descargar` |
| Multi-sociedad emisora (multi-dominio Mailgun) | modelo `Sociedad` |
| Multi-despacho y multi-asesor | modelos `Despacho`, `Asesor`, `Cliente` |
| Auditoría inmutable de cada envío | tabla `envios` con `archivo_sha256`, `adjuntos_json`, `mailgun_message_id` |
| Importación masiva de clientes desde Excel/CSV | `panel/pages/3_Importar.py` |
| Dashboard "Mission Control" con métricas y alertas | `panel/app.py` |
| Autenticación por cookie HTTP-only + bcrypt | `get_current_user_cookie`, `hash_password_usuario` |
| Seguridad de webhook: firma HMAC + anti-replay + límites | `verificar_firma_mailgun`, `registrar_token_webhook`, `MAX_WEBHOOK_*` |

---

## 2. Problemas que resuelve

Los problemas que resuelve están escritos directamente en la lógica del sistema:

### 2.1. Distribución manual de facturas (problema operativo)
Hoy el asesor recibe facturas de proveedores en su bandeja y debe identificar a qué cliente del despacho corresponden, reenviárselas, y archivarlas. El webhook (`recibir_email_mailgun`) automatiza el ciclo completo: forward → parse XML → lookup por RFC receptor → envío al correo del cliente final → confirmación al asesor. Sin abrir una app.

### 2.2. Pérdida de trazabilidad (problema fiscal)
La tabla `Envio` (`shared/database.py:190`) registra para cada factura: UUID del CFDI, RFC emisor/receptor, monto, hash SHA-256 del archivo, IDs de Mailgun, fecha de recepción, fecha de envío, estado, cuerpo enviado, y metadata de adjuntos. Esto da una **cadena de custodia** desde que el correo llega al sistema hasta que se entrega al cliente — útil para defenderse ante auditorías de materialidad bajo la Reforma Fiscal 2026.

### 2.3. Errores de XML/PDF mal emparejados (problema de calidad)
`emparejar_archivos` agrupa adjuntos por nombre base e identifica huérfanos (sólo XML o sólo PDF). El asesor recibe una **confirmación consolidada** (`enviar_confirmacion_consolidada`) con: enviadas OK, con error, y archivos sin pareja. Esto convierte un fallo silencioso en un reporte accionable.

### 2.4. Respuestas perdidas del cliente final (problema de seguimiento)
Cada envío se hace con `Reply-To: reply+{envio_id}@dominio` (VERP). Cuando el cliente responde, el sistema:
1. Detecta el `envio_id` por regex.
2. Guarda la respuesta y adjuntos en BD (`CorreoRecibido`) y filesystem.
3. Reenvía la respuesta al asesor original con contexto del envío.
4. Marca el envío como `respuesta_recibida`.

El asesor ve toda la conversación sin perder el hilo, y queda guardada en el buzón consultable por sociedad.

### 2.5. Falta de evidencia exportable (problema de auditoría)
`/buzon/descargar` reconstruye correos enviados y recibidos como archivos `.eml` reales (multipart + adjuntos) y los empaqueta en un ZIP filtrado por dominio y rango de fechas. Esto permite entregar evidencia en formato estándar de email a auditores o al SAT.

### 2.6. Seguridad operativa
- Firma HMAC del webhook contra signing key **por dominio** (no global), con ventana de 5 minutos.
- Anti-replay vía `Configuracion.clave = mailgun_replay_*`.
- Lista blanca de asesores autorizados (`verificar_asesor_autorizado`) — un correo de un remitente no registrado es rechazado.
- Límites de upload: 50 MB por request, 20 adjuntos máx, 30 MB por adjunto.
- Sesiones de panel: cookie HTTP-only + `secure` + `samesite=lax` + expiración 2h.

---

## 3. Cómo ayuda a los despachos contables

Mapeando lo que está en el código a beneficios concretos para un despacho:

### 3.1. Cero captura manual
El asesor sigue trabajando en su bandeja de Gmail/Outlook. Reenvía el correo del proveedor a una dirección del sistema (ej. `facturas@<dominio-del-despacho>`) y termina. El RFC del receptor sale del XML — no hay que escribirlo, no hay que elegir cliente de una lista, no hay que adjuntar nada en una UI.

### 3.2. Escalabilidad por asesor
El modelo `Asesor → Cliente` permite que cada asesor sólo vea sus clientes en el panel (`panel/app.py:54`, filtro en historial y clientes). Un asesor que hoy maneja 30 clientes puede manejar 100+ sin que el cuello de botella sea el envío manual.

### 3.3. Multi-sociedad emisora desde el día uno
Un despacho que opera para varios grupos empresariales puede registrar varias `Sociedad` con dominio Mailgun propio (`mailgun_domain`, `mailgun_signing_key`). Cada factura sale desde el dominio que **corresponde al RFC emisor**, no desde uno genérico — algo que un cliente final reconoce como legítimo.

### 3.4. Reforma Fiscal 2026 — defensa en auditoría
El despacho puede demostrar, por cada factura:
- **Quién la mandó** (`email_origen`)
- **Cuándo entró al sistema** (`fecha_recepcion`)
- **Qué se le entregó al cliente** (`cuerpo_enviado`, `adjuntos_json`, hash SHA-256 del XML)
- **Cuándo se envió y con qué ID en Mailgun** (`fecha_envio`, `mailgun_message_id`)
- **Si el cliente respondió y qué dijo** (tabla `correos_recibidos` ligada por `envio_id`)

Esa cadena de custodia es el activo más valioso del sistema frente a un requerimiento de materialidad.

### 3.5. Visibilidad ejecutiva
El dashboard `Mission Control` muestra:
- Facturas del día, enviadas OK, con error, pendientes — con delta vs. ayer.
- Top 5 clientes por volumen (30 días).
- Alertas activas (errores y pendientes).
- Sparkline de 7 días.

El dueño del despacho ve en un vistazo si la operación va bien sin pedirle reportes al asesor.

### 3.6. Onboarding rápido de clientes
La importación masiva desde Excel/CSV (`pages/3_Importar.py`) acepta `rfc`, `razon_social`, `emails`, `despacho`, `asesor_email`. Un despacho con cartera existente carga su base completa en una sola operación.

---

## 4. Lo que el código NO hace (alcance honesto)

Para que el reporte refleje sólo lo construido:

- **No valida el CFDI contra el SAT** (no hay llamadas a webservices del SAT en el código revisado). El parser confía en el XML que llega.
- **No procesa el PDF** — sólo se reenvía como adjunto. Toda la "verdad" sale del XML (comentario explícito en `cfdi_parser.py:8`).
- **No emite facturas** — sólo distribuye facturas ya timbradas por terceros.
- **No tiene contabilidad ni pólizas** — es estrictamente un orquestador de email + auditoría.
- **No tiene firma de inmutabilidad criptográfica más allá del hash SHA-256 del XML** — la "inmutabilidad" depende de no modificar la BD.

---

## 5. Resumen de una línea

> El software convierte el reenvío de un correo con factura en un envío automático, auditable y firmado al cliente correcto del despacho, eliminando trabajo manual y construyendo evidencia para la Reforma Fiscal 2026.

---

# Parte B — Posicionamiento comercial

> Esta sección responde el cuestionario de "Para Despachos Contables". Solo se afirma lo que es **inferible del código**. Lo que requiere decisión de negocio se marca como **fuera de alcance del código**.

## 6. Una frase simple

> Rutea automáticamente facturas CFDI 4.0 que el asesor recibe por correo a sus clientes finales, parseando el XML para identificar el RFC receptor y dejando auditoría completa de cada envío.

## 7. Cliente ideal

**Inferible del código** (no del marketing):
- **Despacho contable con varios asesores** — el modelo `Asesor → Cliente` y los filtros por `asesor_id` en panel sólo tienen sentido si hay equipo.
- **Que opera múltiples sociedades emisoras** — el modelo `Sociedad` con `mailgun_domain` propio asume despachos que emiten/distribuyen para varios grupos.
- **Volumen suficiente para justificar Mailgun + Docker + servidor propio** — no es para un contador independiente con 5 clientes (sería overkill).

Lectura: **despacho mediano (10–100 clientes activos, 2+ asesores)**. Confirmar con ventas.

## 8. País/mercado

**Confirmado: México**. Evidencia en código:
- Parser de CFDI 4.0 con namespaces `sat.gob.mx` (`backend/cfdi_parser.py:19`).
- RFC mexicano (13 caracteres) como clave de ruteo.
- Timezone `America/Mexico_City` hardcodeado (`shared/database.py:37`).
- Refs constantes a "Reforma Fiscal 2026" y "Art. 29-A del CFF" en README.
- Dominio productivo `automatrobot.com.mx`.

## 9. Dolor principal — qué dolores SÍ ataca el código

| Dolor | ¿Lo ataca? | Cómo |
|---|---|---|
| Distribución manual de CFDIs al cliente final | **Sí (core)** | Webhook + ruteo por RFC + envío automático |
| Pérdida de CFDIs | **Sí** | Storage persistente + hash SHA-256 + tabla `Envio` |
| Trazabilidad para SAT/auditoría | **Sí** | Cadena custodia completa, export `.eml` ZIP |
| Seguimiento de respuestas del cliente | **Sí** | VERP + buzón consolidado |
| Conciliación | **No** | No hay módulo de conciliación bancaria/contable |
| Errores SAT / validación contra PAC | **No** | No valida contra webservices SAT |
| Cobranza | **No** | Sin módulo |
| Cierre mensual | **No** | Sin módulo |
| Control de clientes (CRUD básico) | **Sí (parcial)** | Panel de clientes + import Excel |
| Descarga masiva de CFDIs del SAT | **No** | El sistema recibe los CFDIs, no los descarga del SAT |

## 10. Módulos actuales (lo que está en código)

- **Webhook receptor de facturas** (Mailgun → ruteo automático)
- **Parser CFDI 4.0** (XML)
- **Buzón unificado** por sociedad emisora (enviados + recibidos)
- **Exportación a `.eml` (ZIP)** filtrada por dominio/fecha
- **Multi-sociedad / multi-despacho / multi-asesor**
- **Panel de administración** (Streamlit): Clientes, Historial, Importar Excel, Asesores, Sociedades, Configuración, Usuarios
- **Dashboard "Mission Control"** con métricas y alertas
- **Autenticación** (bcrypt + cookie HTTP-only)
- **Seguridad webhook**: firma HMAC por dominio, anti-replay, límites de upload
- **Tracking VERP** de respuestas

**NO existe** en código: timbrado, cobranza, conciliación, descarga CFDI del SAT, validación contra SAT, reportes fiscales, contabilidad.

## 11. Diferenciador vs competencia

**Solo desde lo que hace el código** (no es benchmarking real):
- **Contpaqi / Aspel / Bind / Alegra / QuickBooks** son sistemas contables completos. Nosotros somos **un orquestador de email**, no competimos en su categoría.
- **Facturama** compite en timbrado — nosotros no timbramos.
- **Diferenciador real del código**: flujo **Zero-UI por email** (el asesor no abre la app) + **VERP para hilo de respuesta** del cliente final — no observado en los anteriores.
- Es un **complemento**, no un reemplazo, de un ERP contable.

**Fuera de alcance del código**: comparativa de features detallada por suite. Pendiente de benchmarking real.

## 12. Oferta (precio, planes, trial, garantía, setup, onboarding)

**Fuera de alcance del código.** No hay módulo de billing, planes, ni configuración de pricing en el repo. Decisión 100% de negocio.

## 13. CTA del embudo (demo, WhatsApp, prueba, diagnóstico, compra)

**Fuera de alcance del código.** No hay landing, formulario de captura, ni integración con CRM. Decisión de marketing.

## 14. Objeciones típicas — qué responde el código

- **"Ya uso Excel"** → el código no produce contabilidad ni reportes financieros, así que Excel sigue conviviendo. El sistema reemplaza el **forward manual de correos**, no la hoja contable.
- **"Mi sistema actual basta"** → si el sistema actual no parsea XML para rutear automáticamente al cliente final del despacho, sí hay gap. Se valida en demo, no por código.
- **"No quiero migrar"** → **argumento fuerte de venta**: no hay migración de datos contables, sólo se carga el catálogo de clientes (RFC + emails) por Excel. Cero impacto al ERP existente.
- **"Mis clientes no lo usarán"** → el cliente final **no usa la app**, sólo recibe sus facturas por correo igual que siempre. Objeción neutralizable por código.
- **"Es caro"** → fuera de alcance del código.

## 15. Prueba social

**Fuera de alcance del código.** No hay testimonios, casos ni métricas en el repo.
- La memoria del proyecto menciona producción en `automatrobot.com.mx` (al menos 1 cliente real operando), pero no hay datos públicos de ese cliente en código.
- Pendiente: levantar caso de éxito, métricas (facturas/mes procesadas, ahorro de tiempo), screenshots y antes/después.

## 16. Nivel de madurez

**Inferible del código y memoria**:
- **En producción real** desde antes del 2026-05-18 (v1.3.1 desplegada).
- Auditoría técnica de seguridad ya ejecutada (`reporte_auditoria_tecnica_seguridad.md`).
- Hardening completo Fases A-D + hallazgo 8 cerrado.
- Tags estables: v1.1.0, v1.2.0, v1.3.0, v1.3.1.
- Cliente productivo confirmado (`automatrobot.com.mx`).

**Lectura**: producto maduro técnicamente, en producción, probablemente con 1 a pocos clientes. **No es prototipo ni beta**. No hay evidencia en código de "muchos clientes" — al menos 1 confirmado.

## 17. Material existente

**Lo que SÍ existe en el repo**:
- **Docs maestras** (15+, prefijo `@`): `@context_maestro.md`, `@reporte_solucion_fiscal_2026.md`, `@reporte_sistema_completo.md`, `@analisis_validaciones_sat.md`, `@requisitos_fiscales.md`, `@revision_agentes_fiscal.md`, etc.
- **Reportes técnicos**: integración Mailgun, ruteo automático, extracción XML, auditoría de seguridad, comparación de datos.
- **Planes**: hardening, infraestructura, migración a producción, Cloudflare tunnel, refactor sociedades, UI refresh.
- **Manual de servidor**: `GUIA_SERVIDOR.md`, `@guia_verificacion.md`.
- **Demo funcional**: `seed_demo.py` carga datos reales para mostrar el sistema.
- **Bitácora**: `@bitacora.md`, `@logs_desarrollo.md`.

**Lo que NO encontré en el repo**:
- Screenshots / videos del panel.
- Landing page.
- Pitch deck comercial.
- Manual de usuario final (para asesores no técnicos).
- Casos de éxito documentados.
- Acceso demo público.

---

## 18. Resumen accionable

| Tema | Estado |
|---|---|
| Producto técnico | Maduro, en producción |
| Posicionamiento de mercado | Definido por código (México, despachos medianos) |
| Diferenciador técnico claro | Sí (Zero-UI por email + VERP + auditoría) |
| Material técnico/docs internos | Abundante |
| Pricing y planes | **Falta** — decisión de negocio |
| Landing / CTAs / embudo | **Falta** — decisión de marketing |
| Screenshots / video / pitch | **Falta** |
| Casos de éxito + métricas reales | **Falta** — pedir datos al cliente productivo |
| Manual para asesor no técnico | **Falta** |

Lo siguiente que falta no está en código: precios, planes, landing, screenshots comerciales, casos de éxito, CTAs, pitch y manual de usuario final.
