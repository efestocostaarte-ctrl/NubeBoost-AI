## Información técnica — NubeBoost AI

Última actualización: 13/03/2026

Este documento reúne la información técnica principal del proyecto NubeBoost AI: stack, endpoints, qtypes soportados por el gateway, variables de entorno útiles y pasos rápidos para probar en local.

### Stack y servicios

- Frontend: React 18 + Vite (desarrollo y build con `npm run dev` / `npm run build`).
- API Gateway: Node.js + Express (servicio central que enruta y compone respuestas).
- Analytics: Python + FastAPI (servicio que calcula métricas y genera `metrics`/`summary`).
- Extractor: Node.js (scrapers / ETL hacia Postgres).
- Whatsapp bot: Node.js (webhook y envío de mensajes).
- Datos: PostgreSQL (base de datos) y Redis (cache / pubsub).
- Orquestación local: Docker Compose (archivo `docker-compose.yml`).

### Endpoints importantes

- Gateway (principal): `http://localhost:3000`
  - `GET /health` — comprobación de salud.
  - `POST /analyze` — proxy hacia analytics. Body: `{ store_id, query_type, ... }`.
  - `POST /chat` — endpoint de chat que devuelve `summary` y `raw`. Body: `{ store_id, query_type, question }`.
  - `POST /webhook/whatsapp` — webhook para integraciones WhatsApp.
  - `POST /stores/:store_id/trigger-extraction` — dispara extracción (demo).

- Analytics (servicio): `http://localhost:8000/analyze` (por defecto)
  - Recibe `{ store_id, query_type }` y devuelve `{ metrics, summary }`.

- Frontend: `http://localhost:5173` (Vite dev / preview)

Si ejecutas con Docker Compose, el `docker-compose.yml` exporta los puertos 3000 (gateway), 5173 (frontend) y 8000 (analytics).

### QTypes heurísticos soportados por el API Gateway

El Gateway contiene un enrutador heurístico que responde directamente (sin modificar el servicio de analytics) a consultas de marketing y alertas. Los `query_type` actualmente atendidos son:

- marketing_ads
- marketing_email
- promo_performance
- marketing_suggestions
- upsell_strategies
- bundling
- conversion_ideas
- pricing_recommendation
- alerta_margen
- alerta_devoluciones
- alerta_caida_ventas

Cuando el frontend envía `{ query_type: 'marketing_ads', question: '...' }` el gateway llama a analytics para obtener métricas, y luego compone una respuesta amistosa basada en plantillas internas (ej.: ideas para anuncios, alertas de stock, sugerencias de upsell). Para qtypes no heurísticos el flujo es el anterior: analytics → (opcional LLM) → makeFriendly.
### Variables de entorno relevantes

- `ANALYTICS_URL`: URL del servicio analytics (por defecto `http://analytics:8000/analyze`).
- `LLM_PROVIDER` y `OPENAI_API_KEY`: si se configuran, el gateway intentará usar OpenAI para enriquecer resúmenes.
- N8N basic auth vars para `n8n` si se usa: `N8N_BASIC_AUTH_ACTIVE`, `N8N_BASIC_AUTH_USER`, `N8N_BASIC_AUTH_PASSWORD`.

### Comandos rápidos para desarrollo local

1. Levantar toda la stack con Docker Compose (desde la raíz del repo):
```powershell
cd 'C:\Users\dsier\OneDrive\Documentos\proyecto tienda nube\nubeBoost-ai'
docker-compose up -d --build
```

2. Verificar salud:

```powershell
```

3. Ejecutar solo frontend en modo dev (si prefieres no usar Docker para frontend):

```powershell
cd services/frontend
npm run dev
```

4. Probar el chat (ejemplo):

```powershell
Invoke-RestMethod -Method Post -Uri http://localhost:3000/chat -Body (ConvertTo-Json @{ store_id = 'demo_store_hackathon'; query_type = 'marketing_ads'; question = 'Ideas para anuncios en redes sociales' }) -ContentType 'application/json' -Headers @{ 'x-api-key' = 'clave_secreta_entre_servicios' }

### Cómo probar nuevas plantillas / ampliar qtypes

- El código del enrutador está en `services/api-gateway/src/marketing/compose.js`. Añade qtypes al `KNOWN` set y plantillas en `composeReply(qtype, metrics)` para nuevas respuestas.
- Añade pruebas unitarias en `services/api-gateway/test/compose.test.js` y pruebas de integración en `tools/integration_tests/`.

### Notas y consideraciones

- La lógica heurística está pensada como un primer nivel: determinista, sin costes de LLM. Para respuestas más creativas o personalizadas se puede enrutar a un LLM configurado con `OPENAI_API_KEY`.
- Si futuremente quieres personalizar respuestas por tienda, se recomienda mover las plantillas a un archivo de configuración por tienda (JSON o DB).

Si quieres, puedo añadir este archivo al README principal o generar una versión en `docs/ARCHITECTURE.md` con diagramas y enlaces a los archivos mencionados.

### Procesos de análisis (ETL y pipeline)

- Extracción (Extractor):
  - Conectores a Tiendanube / API de tienda que recuperan órdenes, productos, clientes y stocks.
  - Paginación y throttling controlados en `services/extractor` (ver ejemplos en `services/extractor/examples`).
- Transformación (Transform):
  - Limpieza y normalización de campos (fechas en UTC, formatos de precio, normalización de strings).
  - Enriquecimiento: categorización estándar, extracción de palabras clave desde título/descr., cálculo de márgenes unitarios.
  - Agregaciones temporales (por día/semana/mes) para alimentar el motor de métricas.
- Carga (Load):
  - Persistencia en Postgres para históricos y en Redis para cache/latencia baja.
Se recomienda instrumentar pipelines con métricas y logs (por ejemplo, duración de extracción, número de registros, porcentaje de filas con datos faltantes) y exponer endpoints de salud/liveness per-step para facilitar monitoreo/alerts.

### Modelo de categorización (visión general)

Objetivo: asignar a cada producto una categoría normalizada (taxonomía) para poder agregar y comparar métricas entre tiendas con estructuras distintas.

Propuesta de arquitectura del modelo:

- Tipo de modelo: clasificador supervisado (ej.: LightGBM para features tabulares o un clasificador de texto basado en embeddings + MLP / transformer pequeño para títulos y descripciones).
- Entradas (features): título del producto, descripción, atributos (color/talla), categoría bruta del vendedor, precio, vendor id.
- Salidas: categoría normalizada (etiqueta de taxonomía) o probabilidades por clase.
- Persistencia del modelo: guardar artefactos en `services/analytics/models/categorization/` con versioneado (ej. `v1`, `v1.1`).
- Inferencia: el servicio analytics debe exponer una función `predict_category(product)` que se ejecute durante la transformación o a demanda.

Métricas de evaluación recomendadas:
- Accuracy global, Macro-F1, Recall por clase (especialmente en clases minoritarias), matriz de confusión.

Entrenamiento (propuesta de pasos)

1. Recolectar dataset: exportar productos históricos con la categoría final adecuada (etiquetas limpias) desde tiendas con mayor calidad de datos.
2. Preprocesado: normalizar texto, eliminar ruido, tokenización (si se usa modelo textual), generar features adicionales (price buckets, has_images, longitud_descripcion).
3. División train/val/test y experimentación de hiperparámetros.
4. Guardar modelo y registrar artefactos (hash, metadatos, datos de entrenamiento usados).

Comando sugerido (si decides añadir el script):

```powershell
cd services/analytics
python -m src.models.train_categorization --data ../data/product_labels.csv --out models/categorization/v1
```

Nota: en el repositorio actual `services/analytics/src/engine.py` existe la lógica de métricas; si quieres integrar el modelo de categorización, propongo crear `services/analytics/src/models/categorization.py` y un script `train_categorization.py` que implemente el pipeline de entrenamiento.

### Aplicabilidad a distintos tipos de tiendas (verticales)

Este sistema está diseñado para ser genérico: las métricas básicas (ventas, margen, ticket promedio, top productos) son aplicables a la mayoría de tiendas. Sin embargo, la categorización y algunas reglas de negocio pueden necesitar adaptación por vertical o tipo de tienda.

Recomendaciones para soportar múltiples tipos de tienda:

- Taxonomía flexible: mantener una taxonomía base y permitir mapeos específicos por tienda (tabla `category_mappings` en la DB que traduzca categorías del vendedor a la taxonomía base).
- Modelos por vertical opcionales: entrenar un modelo base general y, si hay datos suficientes, entrenar modelos especializados por vertical (ej.: ropa, electrónica, alimentos).
- Transfer learning: usar el modelo base y hacer fine-tuning con muestras etiquetadas por tienda/vertical.
- Configuración por tienda: permitir en la UI/API seleccionar la 'vertical' o aplicar un `store_profile` que ajuste thresholds y reglas (por ejemplo, margen mínimo aceptable distinto por categoría).

### Integración y pasos mínimos para adaptar a una nueva tienda

1. Conectar la tienda al extractor y ejecutar un ciclo completo (extract → transform → analyze) para generar evidencia.
2. Revisar la calidad de las categorías: si la tienda tiene categorías propias, crear mappings iniciales manuales para las top N categorías.
3. Recolectar ~1-5k productos etiquetados (si el volumen lo permite) para entrenar/fintune el modelo de categorización.
4. Desplegar el modelo en `services/analytics` y habilitar la inferencia en el pipeline transform.

Si te parece bien, implemento los artefactos mínimos (archivo `services/analytics/src/models/categorization.py` con una pipeline simple y un script `train_categorization.py`) y añado un ejemplo de dataset y comandos para entrenar localmente. ¿Lo agrego ahora?

---

## Artefactos añadidos (resumen y comandos)

A continuación tienes la lista precisa de archivos que se crearon o actualizaron y cómo usarlos rápidamente.

- `services/analytics/requirements-categorization.txt`
  - Dependencias opcionales para el entrenamiento/inferencia basado en embeddings (sentence-transformers, scikit-learn, joblib, pandas, numpy).

- `services/analytics/src/models/categorization.py`
  - Implementación de la clase `Categorizer` (embedder opcional con sentence-transformers + MLPClassifier). Métodos: `fit`, `predict`, `predict_proba`, `save`, `load`.

- `services/analytics/tools/train_categorization.py`
  - Script CLI para entrenar un modelo desde CSV con columnas `title,label` y guardar artefactos versionados.

- `services/analytics/examples/sample_product_labels.csv`
  - CSV de ejemplo para pruebas rápidas y demos.

- `services/api-gateway/src/marketing/compose.js`
  - Lógica heurística centralizada para qtypes de marketing y alertas (ya importada por `app.js`).

- Tests y scripts de integración añadidos:
  - `services/api-gateway/test/compose.test.js` (unit tests para el composer)
  - `tools/integration_tests/test_chat_marketing.js` (script que prueba `/chat` para varios qtypes)

Comandos útiles (ejemplos)

- Instalar dependencias de categorization (recomendado en un virtualenv dentro de `services/analytics`):

```powershell
cd services/analytics
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements-categorization.txt
```

- Entrenar un modelo de ejemplo (usa `examples/sample_product_labels.csv`):

```powershell
cd services/analytics
python -m tools.train_categorization --data examples/sample_product_labels.csv --out v1
```

- Probar una inferencia usando el modelo guardado:

```powershell
cd services/analytics
.\.venv\Scripts\Activate.ps1
python -c "from src.models.categorization import Categorizer; c=Categorizer(); c.load('v1'); print(c.predict(['Remera azul','Tenis running']))"
```

- Integrar la inferencia en el pipeline de transformación (ejemplo mínimo dentro de `services/analytics/src/engine.py`):

```python
# pseudo-código
from src.models.categorization import Categorizer
cat = Categorizer()
cat.load('v1')

def predict_category_for_product(product):
    title = product.get('title')
    return cat.predict([title])[0]
```

Notas finales

- Todos los artefactos están versionados localmente en `services/analytics/models/categorization/` tras ejecutar `train_categorization.py`.
- Si quieres que añada el endpoint interno `POST /predict-category` en analytics o que integre la inferencia directamente en `calculate_metrics`, lo implemento y añado pruebas/ejemplos.

