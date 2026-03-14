# Documentación resumida — NubeBoost AI

Contenido:
- Requisitos previos
- Cómo ejecutar localmente
- Cómo ejecutar tests por servicio
- Cómo usar el Agente QA

Requisitos
- Docker Desktop (recomendado)
- Node.js 20+
- Python 3.11+ (para analytics) — opcional si se usa Docker

Arranque rápido
1. Copiar `.env.example` a `.env` y completar credenciales (Tiendanube, Twilio/Meta, Postgres)
2. Levantar servicios:

```powershell
docker-compose up --build
```

3. Ejecutar migraciones y seed:

```powershell
docker-compose exec api-gateway node database/seed.js
```

Ejecutar tests (por servicio)

- Extractor (Node/Jest):

```powershell
cd services\extractor
npm install
npm test
```

- API Gateway (Node/Jest + Supertest):

```powershell
cd services\api-gateway
npm install
npm test
```

- Analytics (Python/pytest):

Si tienes Python 3.11 local:
```powershell
cd services\analytics
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install --upgrade pip
pip install -r requirements.txt
pip install pytest
pytest -q
```

Si no tienes Python local y Docker Desktop está corriendo:
```powershell
docker run --rm -v "<ruta_a_repo>\services\analytics:/app" -w /app python:3.11-buster bash -lc "pip install --no-cache-dir -r requirements.txt pytest && pytest -q"
```

Agente QA — generar y ejecutar smoke tests

El agente QA crea tests simples de smoke en cada servicio y mantiene `services/qa/tasks.json` con el estado.

Generar tests:

```powershell
cd services\qa
node generate_tests.js
```

Ejecutar smoke tests (cada servicio tiene su test creado): ejecutar el runner de test correspondiente (npm test o pytest) en la carpeta del servicio.

Documentación y checkpoints
- Consulta `docs/AVANCE.md` para ver el estado por agente y próximos pasos.


