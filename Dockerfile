# Stage 1: build the pages
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
# The website key from the ViteNest admin panel. Without it, no ads are shown.
ARG VITE_VITENEST_SITE_KEY=""
ENV VITE_VITENEST_SITE_KEY=$VITE_VITENEST_SITE_KEY
RUN npm run build

# Stage 2: serve them with nginx
FROM nginx:alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
