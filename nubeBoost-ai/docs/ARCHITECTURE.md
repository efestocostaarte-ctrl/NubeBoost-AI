# Arquitectura técnica del sistema — NubeBoost AI

Este documento describe la arquitectura técnica del MVP, el diagrama de alto nivel, el flujo de datos con la API de Tiendanube y una hoja de ruta compacta para entregar un MVP en 48 horas.

## 1) Resumen general

- Objetivo: ofrecer inteligencia de ventas sencilla para dueños de tiendas en Tiendanube — métricas clave, recomendaciones y un chat amigable.
- Principales componentes:
  - Frontend (React + Vite) — UI y chat.
  - API Gateway (Node/Express) — autenticación interna, proxy a analytics, endpoint `/chat` con reescritura amigable y posible enriquecimiento LLM.
  - Analytics (Python, FastAPI) — motor de agregación `calculate_metrics` y endpoints `/analyze` (datos demo o reales).
  - Extractor (Node) — ETL que extrae datos de Tiendanube y publica/guarda en Postgres/Redis.
  - WhatsApp Bot (Node) — webhook para interacción con clientes y para demo.
  - n8n — workflows opcionales y automatizaciones.
  - Postgres — raw order/product storage / migrations.
  - Redis — caché y pub/sub ligero.

### Agentes y responsabilidades (resumen del Prompt Maestro)

- AGENTE 1 — Arquitecto de proyecto: estructura del repo, docker-compose, `.env.example`, README y scripts de arranque.
- AGENTE 2 — Ingeniero de extracción (Extractor ETL): cliente Tiendanube (paginación, rate limit, retries), scheduler cron, almacenamiento raw en Postgres y publicación en Redis.
- AGENTE 3 — Ingeniero de Analytics: motor `calculate_metrics`, endpoints `/analyze`, formatters para WhatsApp y tests de dataset.
- AGENTE 4 — API Gateway: proxy `/analyze`, `/chat`, webhook `/webhook/whatsapp`, endpoints de stores, middlewares (auth, rateLimit, logger).
- AGENTE 5 — WhatsApp Bot: cliente compatible Twilio/Meta, sesión en Redis, flows (onboarding, query, menu) y webhook.
- AGENTE 6 — Orquestación (N8N): workflows ETL, onboarding y weekly report.
- AGENTE 7 — Base de datos: migraciones SQL, seed demo y scripts de migración.
- AGENTE 8 — Integración y demo: scripts de simulación, health_check y guión de demo.


## 2) Diagrama de arquitectura completo (Mermaid)

```mermaid
graph LR
  subgraph Infra
    Postgres[(Postgres DB)]
    Redis[(Redis)]
  end

  subgraph Services
    Extractor[Extractor (ETL)]
    Analytics[Analytics (FastAPI)]
    APIGW[API Gateway (Express)]
    WhatsApp[WhatsApp Bot]
    Frontend[Frontend (Vite + React)]
    n8n[n8n Workflows]
  end

  TiendaNube[Tiendanube API]

  TiendaNube -->|REST /orders /products| Extractor
  Extractor -->|writes| Postgres
  Extractor -->|pub/sub /events| Redis
  Analytics -->|reads raw| Postgres
  Analytics -->|cache| Redis
  APIGW -->|POST /analyze => proxy| Analytics
  Frontend -->|API requests| APIGW
  WhatsApp -->|webhook| APIGW
  n8n -->|triggers / automations| APIGW
  APIGW -->|optionally LLM API| OpenAI[(OpenAI)]

  style Postgres fill:#fff7ed,stroke:#f59e0b
  style Redis fill:#eef2ff,stroke:#3b82f6
  style APIGW fill:#f0f9ff,stroke:#06b6d4
```

> Nota: `OpenAI` es opcional y sólo se usa si configuras `LLM_PROVIDER=openai` y `OPENAI_API_KEY`.

### Render local de diagramas

Se incluyen los ficheros de mermaid en `docs/assets/*.mmd`. Para generar SVG/PNG localmente se provee un script PowerShell `docs/render_mermaid.ps1` que usa `@mermaid-js/mermaid-cli`:

```powershell
cd "<repo-root>"
pwsh docs/render_mermaid.ps1 -input "docs/assets/architecture.mmd" -output "docs/assets/architecture.svg"
```

También puedes usar `npx @mermaid-js/mermaid-cli` directamente.

## 3) Flujo de datos con Tiendanube API (secuencia)

## 3) Flujo de datos con Tiendanube API (secuencia)

```mermaid
sequenceDiagram
  participant TN as Tiendanube API
  participant ET as Extractor
  participant DB as Postgres
  participant RD as Redis
  participant AN as Analytics
  participant GW as API Gateway
  participant FE as Frontend

  TN->>ET: GET /orders, /products (paginado)
  ET-->>DB: INSERT raw_orders, raw_items, raw_products
  ET-->>RD: PUBLISH extraction:complete
  FE->>GW: POST /analyze { store_id, query_type }
  GW->>AN: POST /analyze (proxy)
  AN->>DB: SELECT orders/products (agg)
  AN-->>GW: metrics + summary
  GW->>OpenAI: (opcional) prompt para resumir
  GW-->>FE: { summary amigable, metrics }
```

### Ejemplo de llamadas a Tiendanube (Payloads)

- Obtener órdenes (paginado): GET https://api.tiendanube.com/v1/{store_id}/orders?page=1
- Ejemplo de header: Authorization: Bearer <ACCESS_TOKEN>

Ejemplo de payloads / endpoints internos (API Gateway)

- POST /analyze
  - Body: { "store_id": "demo_store_hackathon", "query_type": "resumen_semanal", "period_days": 7 }
  - Response: { metrics: {...}, summary: "..." }

- POST /chat
  - Body: { "store_id": "...", "query_type": "..." }
  - Response: { summary: "texto amigable", raw: { metrics, summary } }

- POST /stores/register
  - Body: { store_id, access_token }
  - Response: { ok: true, store_id }

Ejemplo de extracción simplificada (archivo de ejemplo): `services/extractor/examples/tiendanube_fetch_example.js`


## 4) Estructura del MVP para 48 horas (plan operativo)

Objetivo: entregar una demo funcional que permita a un usuario ver métricas, interactuar por chat y recibir propuestas accionables.

Tiempo total: 48 horas divididas en 4 bloques de ~12h.

- Bloque 1 (0–12h): Infra + scaffold
  - Preparar `docker-compose` con Postgres, Redis, analytics, api-gateway, frontend, extractor (DONE en repo).
  - Añadir `.env.example` con variables mínimas (POSTGRES_*, API keys). (0.5h)
  - Smoke tests locales (tools/integration_tests). (1h)

- Bloque 2 (12–24h): Endpoints y ETL mínimo
  - Implementar extractor conectado a Tiendanube (usar credenciales demo/quién). (4h)
  - Guardar raw orders/products en Postgres y publicar evento en Redis. (2h)
  - Analytics: `calculate_metrics` revisado para datos reales (2h).

- Bloque 3 (24–36h): Frontend y UX
  - Dashboard básico con 4 tarjetas, top-5, resumen, chat generativo. (4h)
  - Estética y responsive (2h)

- Bloque 4 (36–48h): Integración y hardening
  - Chat `/chat` en gateway con rewriter amigable (puede usar LLM opcional). (2h)
  - Tests E2E y README de despliegue. (2h)
  - Corregir bugs y preparar PR. (2h)

Entregables mínimos de la demo (aceptación):
- `docker-compose up` con servicios levantados.
- Endpoint `/analyze` devuelve `metrics` y `summary` (demo data ok).
- Frontend muestra dashboard + chat con 7 preguntas.
- Runner de integración pasa (tools/integration_tests).

## 4.1 Checklist de checkpoints humanos (H-1 .. H-5)

- H-1: Revisión de `.env.example`, confirmación de versiones Node/Python y Docker Desktop corriendo.
- H-2: Registrar app en Tiendanube, completar OAuth 2.0 y añadir `TIENDANUBE_*` al `.env`.
- H-3: Configurar Twilio o Meta y agregar credenciales WhatsApp al `.env`.
- H-4: Importar workflows en N8N y configurar credenciales (Postgres, Redis, API Key).
- H-5: Ejecutar `demo/health_check.sh`, probar WhatsApp real (sandbox) y tener `demo/simulate_conversation.js` listo.

## 4.2 Migraciones y seed

Los archivos de migración y seed están en `database/migrations/` y `database/seed.js`. Es importante incluir:

- `001_initial_schema.sql` — tablas: stores, raw_orders, raw_products, metrics_cache, whatsapp_log y sus índices.
- `002_seed_demo.sql` — inserta tienda `demo_store_hackathon`, productos y 90 días de órdenes ficticias.
- `seed.js` — script Node para ejecutar las migraciones y el seed en el contenedor `api-gateway`.

Comando rapido para seed (después de levantar servicios):

```powershell
docker-compose exec api-gateway node database/seed.js
```

## 5) Variables de entorno importantes


Lista completa (copiada del Prompt Maestro). Copia esto a `.env.example` y rellena en H-1..H-3:

# ── BASE DE DATOS ──────────────────────────────────────
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=nubeBoost
POSTGRES_USER=nubeBoost_user
POSTGRES_PASSWORD=cambia_esto_en_produccion

# ── REDIS ──────────────────────────────────────────────
REDIS_HOST=redis
REDIS_PORT=6379

# ── API GATEWAY ────────────────────────────────────────
API_GATEWAY_PORT=3000
API_INTERNAL_SECRET=clave_secreta_entre_servicios

# ── TIENDANUBE (completar en H-2) ──────────────────────
TIENDANUBE_CLIENT_ID=
TIENDANUBE_CLIENT_SECRET=
TIENDANUBE_ACCESS_TOKEN=
TIENDANUBE_STORE_ID=

# ── WHATSAPP — TWILIO (completar en H-3 si usas Twilio) ─
WHATSAPP_PROVIDER=twilio
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886

# ── WHATSAPP — META (completar en H-3 si usas Meta) ────
# WHATSAPP_PROVIDER=meta
# META_ACCESS_TOKEN=
# META_PHONE_NUMBER_ID=
# META_WEBHOOK_VERIFY_TOKEN=

# ── N8N ────────────────────────────────────────────────
N8N_PORT=5678
N8N_BASIC_AUTH_ACTIVE=true
N8N_BASIC_AUTH_USER=admin
N8N_BASIC_AUTH_PASSWORD=cambia_esto

## 6) Recomendaciones rápidas para producción

- Usar secretos gestionados (Vault / AWS Secrets Manager / GitHub Secrets) en vez de .env
- TLS en el API Gateway y en los endpoints públicos
- Monitorización: Prometheus + Grafana para métricas y alertas
- Backups y migraciones versionadas para Postgres
- Rate limiting y WAF en el gateway

---
Documento generado automáticamente y mantenible en repo. Puedes editar y ampliar cada sección según necesites.
