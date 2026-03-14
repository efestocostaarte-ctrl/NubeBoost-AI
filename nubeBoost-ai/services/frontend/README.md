Frontend (Vite + React)
=======================

Esta carpeta contiene la aplicación frontend construida con Vite y React.

Build y ejecución (con Docker):

- Construir la imagen:
  docker build -t nubeboost-frontend:latest .
- Ejecutar con Docker (mapear puerto 5173):
  docker run -p 5173:80 --env VITE_API_BASE=http://api-gateway:3000 nubeboost-frontend:latest

En desarrollo usar `npm install` y `npm run dev`.
