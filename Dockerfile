# ---------- build stage ----------
FROM node:22-bookworm-slim AS builder
WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json next.config.ts ./
COPY public ./public
COPY src ./src

ENV NEXT_TELEMETRY_DISABLED=1
RUN npm run build

# ---------- runtime stage ----------
FROM node:22-bookworm-slim AS runner
WORKDIR /app

# Pin the current stable release; changing this also invalidates the install layer.
ARG YTDLP_VERSION=2026.12.06

# ffmpeg for stream merging/extraction; yt-dlp installed from PyPI with the
# curl-cffi extra so extractors that require HTTP impersonation (TikTok,
# Vimeo, …) work. Node (base image) doubles as yt-dlp's JS runtime for
# YouTube challenges.
RUN apt-get update \
  && apt-get install -y --no-install-recommends ffmpeg python3 python3-venv ca-certificates curl \
  && rm -rf /var/lib/apt/lists/* \
  && python3 -m venv /opt/ytdlp \
  && /opt/ytdlp/bin/pip install --no-cache-dir -U pip \
  && /opt/ytdlp/bin/pip install --no-cache-dir -U "yt-dlp[default,curl-cffi]==${YTDLP_VERSION}" \
  && ln -s /opt/ytdlp/bin/yt-dlp /usr/local/bin/yt-dlp \
  && yt-dlp --version

ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    SAVEPOP_TMP=/tmp/savepop-jobs

COPY --from=builder /app/public ./public
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY yt-dlp-plugins ./yt-dlp-plugins

RUN mkdir -p /tmp/savepop-jobs && chown -R node:node /tmp/savepop-jobs /app
USER node

EXPOSE 3000

HEALTHCHECK --interval=30s --timeout=10s --start-period=15s --retries=3 \
  CMD curl -fsS http://127.0.0.1:3000/api/status || exit 1

CMD ["node", "server.js"]
