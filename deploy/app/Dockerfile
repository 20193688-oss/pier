# The hosted test market's web: the landing, the payments app (/app) with Pollar sign-in, the
# dashboard and the docs, built for the test tier against the real API (no mock). Caddy serves
# it on $PORT and proxies /v1 and /.well-known to the API service over Railway's private
# network, so the web and the API share one origin (the session cookie and SEP-10 need it).
#
# Build from the repository's root: docker build -f deploy/app/Dockerfile .
# On Railway: variables RAILWAY_DOCKERFILE_PATH=deploy/app/Dockerfile,
# VITE_POLLAR_PUBLISHABLE_KEY=pub_testnet_... (a publishable key: it ships in the page anyway)
# and API_UPSTREAM=http://<api service's private domain>:4000.

FROM node:24-alpine AS build
WORKDIR /repo
COPY . .
RUN npm ci
RUN npm run build -w @pier/contracts -w @pier/payment-qr
# Railway passes service variables as build arguments when the Dockerfile declares them.
ARG VITE_POLLAR_PUBLISHABLE_KEY
ENV VITE_POLLAR_PUBLISHABLE_KEY=$VITE_POLLAR_PUBLISHABLE_KEY
ENV VITE_APP_TIER=test
RUN test -n "$VITE_POLLAR_PUBLISHABLE_KEY" || (echo "VITE_POLLAR_PUBLISHABLE_KEY is missing" && exit 1)
RUN npm run build -w @pier/web

FROM caddy:2-alpine
COPY deploy/app/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/apps/web/dist /srv
