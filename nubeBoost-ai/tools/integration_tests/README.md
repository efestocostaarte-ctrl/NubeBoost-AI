Integration tests
=================

Estos tests son una pequeña batería de comprobaciones que asumen que los servicios están levantados por `docker-compose`.

Pasos:

1. Asegúrate de tener Docker Desktop corriendo.
2. Desde la raíz del repo ejecuta:

```powershell
docker-compose up --build -d
```

3. En otra terminal, entra al folder de tests e instala dependencias:

```powershell
cd tools/integration_tests
npm install
npm test
```

El script hará peticiones a `/health`, `/analyze`, `/webhook/whatsapp` y a la raíz del frontend.

Si algo falla, revisa los logs de los servicios con `docker-compose logs <service>`.
