# Stage 1: build the pages
FROM node:22-alpine AS builder
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# Stage 2: a small server for the pages. It needs no packages.
FROM node:22-alpine
WORKDIR /app
COPY --from=builder /app/package.json ./
COPY --from=builder /app/server ./server
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/dist-ssr ./dist-ssr

# Set VITENEST_KEY and GTM_ID in the environment settings of the host. Both are optional.
ENV NODE_ENV=production PORT=80
EXPOSE 80
CMD ["node", "server/index.js"]
