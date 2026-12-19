# Stage 1: build the pages
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 2: a small server for the pages and the admin page. It needs no packages.
FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/package.json ./
COPY --from=builder /app/server ./server
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-ssr ./dist-ssr
COPY --from=builder /app/src/lib/ad-slots.json ./src/lib/

# Set ADMIN_PASSWORD on the host, and connect permanent storage to /data.
ENV NODE_ENV=production PORT=80 DATA_DIR=/data
VOLUME /data
EXPOSE 80
CMD ["node", "server/index.js"]
