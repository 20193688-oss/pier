# The hosted test market's back end: one image, two Railway services.
#
#   - the API (default): applies the database migrations, then serves on $PORT (4000 elsewhere),
#     with its jobs on (indexer, matcher, expiry, sponsored submission, webhooks). Its variables
#     come from `npm run railway -- env` (.dev-stack/railway-api.env), plus DATABASE_URL.
#   - the market makers (PIER_ROLE=market-makers): the automated test merchants' bots and the
#     price refresh, scripts/market-makers.ts. Its variables come from `npm run railway -- seed`.
#
# Build from the repository's root: docker build -f deploy/api/Dockerfile .
# On Railway: variable RAILWAY_DOCKERFILE_PATH=deploy/api/Dockerfile on both services.

FROM node:24-slim
# Prisma's migration engine needs OpenSSL; the RPC and price calls need the CA bundle.
RUN apt-get update \
  && apt-get install -y --no-install-recommends openssl ca-certificates \
  && rm -rf /var/lib/apt/lists/*
WORKDIR /repo
COPY . .
RUN npm ci
# The API imports these two workspaces' built output; the market makers run the SDK's bot.
RUN npm run build -w @pier/contracts -w @pier/payment-qr \
  && npm run build -w @pier/api \
  && npm run build -w @pier/sdk
ENV NODE_ENV=production
CMD ["sh", "-c", "if [ \"$PIER_ROLE\" = market-makers ]; then exec node scripts/market-makers.ts; else cd apps/api && npx prisma migrate deploy && exec node dist/main.js; fi"]
