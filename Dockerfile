# syntax=docker/dockerfile:1

# ---- Dangde Games Studio (Node.js + ws) ----
FROM node:20-alpine

ENV NODE_ENV=production \
    PORT=8090 \
    HOST=0.0.0.0

WORKDIR /app

# Install dependencies first (better layer caching).
COPY package.json package-lock.json* ./
RUN npm ci --omit=dev --no-audit --no-fund || npm install --omit=dev --no-audit --no-fund

# Copy the application (static frontend lives in /public).
COPY server.js ./
COPY public ./public

# Run as a non-root user.
RUN addgroup -S app && adduser -S app -G app \
    && chown -R app:app /app
USER app

EXPOSE 8090

HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||8090)+'/healthz').then(r=>process.exit(r.ok?0:1)).catch(()=>process.exit(1))"

CMD ["node", "server.js"]
