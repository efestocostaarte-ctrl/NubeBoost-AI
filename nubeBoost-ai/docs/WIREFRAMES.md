# Wireframes del Dashboard — NubeBoost AI

Este archivo contiene wireframes en formato Mermaid y descripciones para las vistas principales del dashboard del MVP.

## 1) Vista principal — Desktop

```mermaid
flowchart LR
  Top[Topbar: NubeBoost · Logo · Estado]
  Sidebar[Sidebar: Configuración · Propuestas · Chat rápido]
  Main[Main: Estadísticas principales · Top5 · Resumen]
  Top -->|layout| Sidebar
  Top -->|layout| Main
  Sidebar --- Main
```

Descripción:
- Topbar: logo, nombre de la tienda, botón de refrescar.
- Sidebar: formulario compacto para `store_id` y `API key`, lista de propuestas pre-cargadas y el chat con 7 preguntas.
- Main: fila de tarjetas (Ventas, Utilidad, Órdenes, Ticket promedio), una sección grande de Top-5 y una tarjeta con `Resumen amigable`.

## 2) Wireframe - estructura de tarjetas (Mermaid grid approximation)

```mermaid
flowchart TB
  subgraph Dashboard
    direction TB
    stats[Cards Row: Ventas | Utilidad | Órdenes | Ticket]
    content[Content Area]
    content --> top5[Top 5 productos]
    content --> summary[Resumen amigable]
  end
```

## 3) Mobile — prioridad

```mermaid
flowchart TB
  TopM[Topbar]
  StatsM[Cards (h-scroll)]
  MainM[Top5]
  ChatM[Chat rapide]
  TopM --> StatsM --> MainM --> ChatM
```

## 4) Interacción del Chat (wireflow)

```mermaid
sequenceDiagram
  participant User
  participant FE
  participant GW
  participant AN
  User->>FE: click preset question
  FE->>GW: POST /chat
  GW->>AN: POST /analyze
  AN-->>GW: metrics + summary
  GW-->>FE: friendly summary
  FE-->>User: show bot message
```

### Chat panel (detalle)

```mermaid
flowchart LR
  ChatPanel[Chat Panel]
  Presets[7 Preguntas Pre-cargadas]
  History[Historial de Mensajes]
  ChatPanel --> Presets
  ChatPanel --> History
```

### Proposals panel (detalle)

```mermaid
flowchart LR
  Proposals[Proposals]
  Proposal1[Optimiza ficha]
  Proposal2[Campaña de recuperación]
  Proposals --> Proposal1
  Proposals --> Proposal2
```

### Demo interaction (simulación)

Secuencia de la demo (ejecutada por `demo/simulate_conversation.js`):

1. Usuario: "Hola"
2. Usuario: "¿Cuál fue mi producto más vendido esta semana?"
3. Usuario: "¿Y cuál tiene mayor margen?"
4. Usuario: "Dame el resumen de la semana"

La UI debe mostrar claramente la latencia de respuesta y el resumen amigable para el público.

## 5) Notas de UX
- Usa frases cortas y ejemplos en la UI (e.g. "Tu producto estrella: Zapato rojo — 12 vendidos").
- Añade CTA claros en cada propuesta (e.g. "Crear campaña" o "Destacar en home").
- Evita jerga técnica en el chat; usa emojis y lenguaje cotidiano.

### Exportar wireframes

Los wireframes mermaid están en `docs/assets/wireframes.mmd`. Puedes generar SVG con el script `docs/render_mermaid.ps1` o con `npx @mermaid-js/mermaid-cli -i docs/assets/wireframes.mmd -o docs/assets/wireframes.svg`.


---
Estos wireframes son punto de partida; puedo generar PNG/SVG a partir de estas mermaid diagrams si lo prefieres, o exportar a un Figma básico.
