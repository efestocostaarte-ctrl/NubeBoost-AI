# Revisions y Mejoras sugeridas

1. Seguridad
  - Mover secrets a un vault (HashiCorp/Secrets Manager) en vez de .env
  - Añadir HTTPS y certificados para endpoints públicos

2. Escalabilidad
  - Reemplazar in-memory rate limiter por Redis-based limiter
  - Convertir extractor a worker con colas (RabbitMQ/Redis Streams)

3. Observabilidad
  - Añadir tracing (OpenTelemetry) y métricas (Prometheus/Grafana)
  - Centralizar logs (ELK / Loki)

4. Tests y CI
  - Configurar Github Actions para ejecutar tests y linters
  - Añadir tests de integración end-to-end con DB en memoria

5. Performance
  - Optimizar queries y añadir índices adicionales
  - Pre-calcular métricas pesadas en batch

6. Documentación
  - Completar Postman collection con ejemplos y auth
  - Instrucciones detalladas para N8N y creación de credenciales
