# The public demo of the web: the landing, the payments app (/app), the dashboard and the docs,
# built with the in-browser mock API (VITE_MOCK=1): sample data, so it needs no API, database,
# keys or Pollar, and moves no real money. Served by Caddy on $PORT.
#
# Build from the repository's root: docker build -f deploy/web-demo/Dockerfile .
# On Railway: root directory empty (the repo), variable RAILWAY_DOCKERFILE_PATH=deploy/web-demo/Dockerfile.

FROM node:24-alpine AS build
WORKDIR /repo
COPY . .
RUN npm ci
# The web imports these two workspaces' built output (dist/).
RUN npm run build -w @pier/contracts -w @pier/payment-qr
ENV VITE_MOCK=1
RUN npm run build -w @pier/web

FROM caddy:2-alpine
COPY deploy/web-demo/Caddyfile /etc/caddy/Caddyfile
COPY --from=build /repo/apps/web/dist /srv
