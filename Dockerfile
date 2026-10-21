# ----------------------------------------------------
# Stage 1: Build de la SPA con Node 20 LTS
# ----------------------------------------------------
FROM node:20-alpine AS builder

WORKDIR /app

# Cache de paquetes npm
COPY package*.json ./
RUN npm ci

# Copia de código fuente y compilación Vite
COPY . .
RUN npm run build

# ----------------------------------------------------
# Stage 2: Servidor Web Nginx Alpine ultraligero
# ----------------------------------------------------
FROM nginx:alpine

LABEL maintainer="El Puerto Cevichero Frontend Team"
LABEL description="Frontend Web POS React 19 servido por Nginx"

# Copiar configuración personalizada para Single Page Application
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf

# Copiar artefactos compilados desde el builder
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
