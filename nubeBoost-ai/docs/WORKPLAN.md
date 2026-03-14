WORKPLAN - NubeBoost AI
=======================

Objetivo: completar y hardening del MVP NubeBoost AI para demo y preparación para staging.

Fases y milestones

1) Hardening & CI (1 week)
  - Implementar CI (unit + pytest + integration) — DONE (workflow creado).
  - Enforce secrets: crear `.env` template, validación al arranque — Persona: Backend
  - Añadir liveness/readiness y graceful shutdown — Persona: Backend

2) OAuth + Integración Tiendanube (1.5 week)
  - Endpoint OAuth (callback), persistencia tokens, job de refresh — Persona: Backend
  - UI flow en frontend para vincular tienda — Persona: Frontend
  - Tests para flujo OAuth (mock) — Persona: QA

3) Observability (1 week)
  - Instrumentación Prometheus en Node services y Python (metrics) — Persona: Backend
  - Desplegar Prometheus + Grafana en compose; dashboards básicos — Persona: DevOps

4) Production readiness (2 weeks)
  - TLS (ingress / traefik) y Docker secrets / Vault integration — Persona: DevOps
  - Migrations automation + backup scripts — Persona: Backend
  - Add resource limits and readiness probes (k8s) — Persona: DevOps

5) E2E & QA (ongoing)
  - Expandir integration tests (include DB checks, order generation)
  - Add smoke tests for WhatsApp flows and frontend interactions

Deliverables inmediatos (this sprint)
- `.github/workflows/ci.yml` (added)
- `tools/integration_tests` (exists)
- `.env.example` validation script (proposed)

Riesgos y mitigaciones
- Secrets in repo: Mitigate by using Docker secrets / CI secrets
- External API gating (Tiendanube / Meta): document manual steps and use staging credentials

Próximos pasos sugeridos (elige 1):
1. Implementar OAuth flow para Tiendanube (endpoints + DB schema + example front-end flow).
2. Añadir Prometheus + Grafana en docker-compose y exponer /metrics en servicios.
3. Añadir validación fail-fast de `.env` en `api-gateway` y actualizar README.
