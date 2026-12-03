import { localApiEnv } from '@/dev/local-env';
import type { DevAccounts, DevChain, DevMarket } from '@/dev/stellar-dev';

/**
 * A dev market hosted on a server (Railway): the market `npm run dev:stack`
 * deployed on testnet, served publicly. The API runs as in production
 * (NODE_ENV=production: no dev tools, secure cookies, three distinct server
 * keys) behind the web's own origin, which proxies `/v1` and `/.well-known` to
 * it, so the session cookie and SEP-10 stay same-origin. Its keys are the dev
 * stack's (test keys, testnet only).
 */

/** The stack's saved state (`.dev-stack/stack.json`) this module reads. */
export interface HostedStack {
  chain: DevChain;
  market: DevMarket;
  accounts: DevAccounts;
  dataEncryptionKey: string;
}

/** Variables the hosted API must not carry: dev-only switches and the local network's host. */
const DROPPED = [
  'DATABASE_URL',
  'HOST',
  'DEV_TOOLS',
  'DEV_WALLET_SECRETS',
  'WEBHOOKS_ALLOW_INSECURE',
];

/**
 * The hosted API's environment, from the stack's state and the web's public
 * origin (https). DATABASE_URL is left out: the host provides it (Railway's
 * Postgres reference). `HOST=::` listens on IPv4 and IPv6 (Railway's private
 * network); two proxy hops (the host's edge and the web's proxy) are trusted.
 */
export function hostedApiEnv(input: {
  stack: HostedStack;
  webOrigin: string;
  port?: number;
}): Record<string, string> {
  const web = new URL(input.webOrigin);
  if (web.protocol !== 'https:') throw new Error('the web origin must be https');
  if (input.stack.chain.network !== 'testnet') {
    throw new Error('only a testnet dev market can be hosted');
  }
  const origin = web.origin;
  const port = input.port ?? 4000;
  const env = localApiEnv({
    port,
    databaseUrl: '',
    chain: input.stack.chain,
    market: input.stack.market,
    accounts: input.stack.accounts,
    dataEncryptionKey: input.stack.dataEncryptionKey,
    webOrigin: origin,
  });
  for (const name of DROPPED) delete env[name];
  return {
    ...env,
    NODE_ENV: 'production',
    HOST: '::',
    PORT: String(port),
    PUBLIC_API_URL: origin,
    WEB_ORIGINS: origin,
    SEP10_HOME_DOMAIN: web.host,
    CHECKOUT_URL: `${origin}/pay`,
    COOKIE_SECURE: 'true',
    TRUST_PROXY: '2',
    JOB_INTERVAL_MS: '2000',
    WEBHOOK_INTERVAL_MS: '2000',
  };
}

/** One merchant the market makers service keeps priced; with a secret, a bot also plays it. */
export interface MarketMaker {
  name: string;
  apiKey: string;
  spreadBps: number;
  /** A TEST key: the simulated merchant bot signs with it. Absent: priced only (a manual merchant). */
  secret?: string;
}

const TEST_KEY = /^pk_test_[A-Za-z0-9_-]+$/;
const SECRET = /^S[A-Z2-7]{55}$/;

/**
 * Reads `MARKET_MAKERS` (JSON, written by `node scripts/railway.ts seed`): the
 * merchants to reprice and the bots to run. Refuses a live API key, a key that
 * is not a Stellar secret, a spread outside 0-10 000 bps, or two entries with
 * the same name.
 */
export function parseMarketMakers(raw: string | undefined): MarketMaker[] {
  if (!raw?.trim()) throw new Error('MARKET_MAKERS is empty');
  let value: unknown;
  try {
    value = JSON.parse(raw);
  } catch {
    throw new Error('MARKET_MAKERS is not JSON');
  }
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error('MARKET_MAKERS must be a non-empty list');
  }
  const names = new Set<string>();
  return value.map((item: unknown, i): MarketMaker => {
    const at = `MARKET_MAKERS[${i}]`;
    if (typeof item !== 'object' || item === null) throw new Error(`${at} is not an object`);
    const { name, apiKey, spreadBps, secret } = item as Record<string, unknown>;
    if (typeof name !== 'string' || !name.trim()) throw new Error(`${at}.name is missing`);
    if (names.has(name)) throw new Error(`${at}.name repeats ${name}`);
    names.add(name);
    if (typeof apiKey !== 'string' || !TEST_KEY.test(apiKey)) {
      throw new Error(`${at}.apiKey must be a test API key (pk_test_...)`);
    }
    if (
      typeof spreadBps !== 'number' ||
      !Number.isInteger(spreadBps) ||
      spreadBps < 0 ||
      spreadBps > 10_000
    ) {
      throw new Error(`${at}.spreadBps must be an integer from 0 to 10000`);
    }
    if (secret !== undefined && (typeof secret !== 'string' || !SECRET.test(secret))) {
      throw new Error(`${at}.secret must be a Stellar secret key (S...)`);
    }
    return { name, apiKey, spreadBps, ...(secret ? { secret } : {}) };
  });
}

/**
 * Writes variables as `KEY=value` lines for a host's raw editor (dotenv): a
 * value with quotes, spaces or `#` (JSON, for one) goes in single quotes, which
 * dotenv reads literally.
 */
export function envFile(vars: Record<string, string>): string {
  return (
    Object.entries(vars)
      .map(([k, v]) => {
        if (/[\r\n']/.test(v)) throw new Error(`${k} holds a line break or a single quote`);
        return /["\s#`$]/.test(v) ? `${k}='${v}'` : `${k}=${v}`;
      })
      .join('\n') + '\n'
  );
}
