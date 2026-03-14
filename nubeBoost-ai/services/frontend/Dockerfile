# Multi-stage Dockerfile for Vite + React frontend
# Stage 1: build using Node
FROM node:20-alpine AS build
WORKDIR /app
# copy package files (package-lock.json may be absent)
COPY package*.json ./
RUN npm ci --silent || npm install --silent
COPY . .
ARG VITE_API_BASE
RUN npm run build

# Stage 2: serve with nginx
FROM nginx:stable-alpine
COPY --from=build /app/dist /usr/share/nginx/html
# Remove default nginx config and add our own
RUN rm /etc/nginx/conf.d/default.conf
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
