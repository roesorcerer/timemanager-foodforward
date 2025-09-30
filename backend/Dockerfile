# ───── Stage 1: build native sqlite3 ─────
FROM node:20-bullseye AS builder   
ARG CACHEBUST=1    

WORKDIR /app
RUN echo "cachebust=$CACHEBUST"
# 1. copy manifests first (better layer cache)
COPY package*.json ./



# 2. install tool‑chain → compile sqlite3
RUN apt-get update && \
    DEBIAN_FRONTEND=noninteractive apt-get install -y --no-install-recommends \
        build-essential python3 make gcc g++ && \
    rm -rf /var/lib/apt/lists/*

ENV SQLITE3_FORCE_COMPILE=1
RUN npm ci --omit=dev           
RUN npm rebuild sqlite3 --build-from-source

# 3. copy the rest of the backend
COPY . .

# ───── Stage 2: slim runtime ─────
FROM node:20-slim

WORKDIR /app
COPY --from=builder /app /app

RUN mkdir -p /db \
    && ln -s /data/db.sqlite /db.sqlite

EXPOSE 3000
CMD ["node", "server.js"]
