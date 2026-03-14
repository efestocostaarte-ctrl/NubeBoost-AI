# NubeBoost AI

Plataforma de inteligencia de ventas para tenderos de Tiendanube (MVP de hackathon).

Requisitos:
- Docker Desktop
- Node.js 20+ (para desarrollo local)
- Python 3.11+ (para analytics)

Instrucciones rápidas:
1. Copiar `.env.example` a `.env` y completar credenciales.
2. Levantar los servicios:
   docker-compose up --build
3. Ejecutar migraciones/seed:
   docker-compose exec api-gateway node database/seed.js

Nota sobre frontend:
- El `Dockerfile` de `services/frontend` ahora usa un build multietapa (Node -> nginx). La imagen sirve los archivos estáticos en el puerto 80 del contenedor y `docker-compose.yml` mapea el puerto 5173 del host a 80 del contenedor.

Estructura del repo:
- services/: código de cada microservicio
- n8n/workflows: workflows exportables
- database/migrations: scripts SQL de migración y seed
- demo/: scripts de demostración

Checkpoint H-1: Revisa `.env.example`, confirma versiones de Node/Python y que Docker Desktop esté corriendo. Responde "H-1 OK" para continuar con el Agente 2. (Recibido)

Siguiente: Agente 2 (Extractor) implementado parcialmente — correr `npm install` en `services/extractor` y ejecutar `npm test` para validar los tests unitarios.

Modelo de categorización (opcional)
----------------------------------

Se añadió un pipeline de categorización basado en embeddings y un clasificador MLP en `services/analytics/src/models/categorization.py`.

Para entrenar un modelo de ejemplo con los datos de muestra:

```powershell
cd services/analytics
python -m tools.train_categorization --data examples/sample_product_labels.csv --out v1
```

Dependencias opcionales para entrenar (instala en el entorno de analytics):

```powershell
pip install -r requirements-categorization.txt
```

Esto generará artefactos en `services/analytics/models/categorization/`.
