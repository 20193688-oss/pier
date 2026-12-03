/**
 * `npm run railway -- <command>`: serves the testnet market `npm run dev:stack -- --testnet`
 * deployed (its contract, keys and merchants, all in .dev-stack/) from Railway. Runs on the
 * machine that holds .dev-stack/; nothing it writes is committed (.dev-stack/ is gitignored).
 *
 *   env  --web https://<app>.up.railway.app
 *        Writes .dev-stack/railway-api.env: the API service's variables (production mode,
 *        the stack's server keys). Paste them into the API service's Raw Editor and add
 *        DATABASE_URL as a reference to Railway's Postgres.
 *
 *   seed --web https://<app>.up.railway.app
 *        Once the app answers: seeds the hosted database through the public API (the
 *        merchant "Pampa Cambio" with its offers and methods, a business, a charge) and sets
 *        the three automated merchants up again on it (their keys and on-chain liquidity are
 *        the stack's, reused). Writes .dev-stack/railway-market-makers.env: the market makers
 *        service's variables (its API keys and the bots' TEST secrets). Run it again to
 *        resume after a failure; delete .dev-stack/railway-merchants.json to start over.
 *
 * The local stack keeps its own files: this script reads stack.json and merchants.json and
 * never writes them.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { BotMerchant, HostedStack } from '@pier/api/dev';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const STATE_DIR = join(ROOT, '.dev-stack');
const STACK_FILE = join(STATE_DIR, 'stack.json');
const LOCAL_MERCHANTS_FILE = join(STATE_DIR, 'merchants.json');
/** The automated merchants' set-up on the hosted database (their keys stay the stack's). */
const HOSTED_MERCHANTS_FILE = join(STATE_DIR, 'railway-merchants.json');
const HOSTED_SEED_FILE = join(STATE_DIR, 'railway-seed.json');
const API_ENV_FILE = join(STATE_DIR, 'railway-api.env');
const MAKERS_ENV_FILE = join(STATE_DIR, 'railway-market-makers.env');

function log(message: string): void {
  console.log(`[railway] ${message}`);
}

function option(args: string[], flag: string): string | undefined {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
}

function webOrigin(args: string[]): string {
  const raw = option(args, '--web');
  if (!raw) throw new Error('missing --web https://<app>.up.railway.app');
  const url = new URL(raw);
  if (url.protocol !== 'https:') throw new Error('--web must be an https address');
  return url.origin;
}

function readStack(): HostedStack {
  if (!existsSync(STACK_FILE)) {
    throw new Error(`${STACK_FILE} is missing: run npm run dev:stack -- --testnet first`);
  }
  const stack = JSON.parse(readFileSync(STACK_FILE, 'utf8')) as HostedStack;
  if (stack.chain.network !== 'testnet') {
    throw new Error(
      'the saved stack is not on testnet: run npm run dev:stack -- --testnet --reset',
    );
  }
  return stack;
}

function readJson<T>(file: string): T | null {
  return existsSync(file) ? (JSON.parse(readFileSync(file, 'utf8')) as T) : null;
}

async function main(): Promise<void> {
  const [command, ...args] = process.argv.slice(2);
  const dev = await import('@pier/api/dev');

  if (command === 'env') {
    const web = webOrigin(args);
    const env = dev.hostedApiEnv({ stack: readStack(), webOrigin: web });
    writeFileSync(API_ENV_FILE, dev.envFile(env), { mode: 0o600 });
    log(`wrote ${API_ENV_FILE} (${Object.keys(env).length} variables; it holds TEST secret keys)`);
    log('paste it into the API service: Variables > Raw Editor; then add DATABASE_URL');
    return;
  }

  if (command === 'seed') {
    const web = webOrigin(args);
    const stack = readStack();
    const { chain, market, accounts } = stack;

    const health = await fetch(`${web}/v1/market?tier=test`).catch((err: unknown) => {
      throw new Error(`${web} does not answer (${String(err)}): is the app service online?`);
    });
    if (!health.ok)
      throw new Error(`${web}/v1/market answered ${health.status}: is the API online?`);

    let seed = readJson<Awaited<ReturnType<typeof dev.seedDevMarket>>>(HOSTED_SEED_FILE);
    if (seed) {
      log('the hosted database was seeded before: syncing it (idempotent)');
      seed = await dev.syncDevSeed({
        apiUrl: web,
        webOrigin: web,
        chain,
        market,
        accounts,
        seed,
        log,
      });
    } else {
      log('seeding the hosted database through its API (on testnet this takes a few minutes)');
      seed = await dev.seedDevMarket({ apiUrl: web, webOrigin: web, chain, market, accounts, log });
    }
    writeFileSync(HOSTED_SEED_FILE, JSON.stringify(seed, null, 2), { mode: 0o600 });

    const feed = new dev.PriceFeed({ log });
    await feed.refresh();
    // First run on this database: the stack's merchants (keys, chain set-up) with their
    // database part done again. After that: this file, resumed.
    const hosted = readJson<BotMerchant[]>(HOSTED_MERCHANTS_FILE);
    const previous = hosted ?? readJson<BotMerchant[]>(LOCAL_MERCHANTS_FILE);
    log('setting up the automated merchants on the hosted database');
    const merchants = await dev.setUpBotMerchants({
      apiUrl: web,
      webOrigin: web,
      chain,
      market,
      accounts,
      feed,
      previous,
      freshDatabase: hosted === null,
      save: (list) =>
        writeFileSync(HOSTED_MERCHANTS_FILE, JSON.stringify(list, null, 2), { mode: 0o600 }),
      log,
    });
    const ready = merchants.filter(dev.botMerchantReady);
    if (ready.length < merchants.length) {
      log(
        `${merchants.length - ready.length} merchant(s) not ready: run this command again to resume`,
      );
    }

    const makers = [
      {
        name: dev.SEEDED_MERCHANT_NAME,
        apiKey: seed.merchant.apiKey,
        spreadBps: dev.SEEDED_MERCHANT_SPREAD_BPS,
      },
      ...ready.map((m) => ({
        name: m.displayName,
        apiKey: m.api?.apiKey ?? '',
        spreadBps: m.spreadBps,
        secret: m.secret,
      })),
    ];
    dev.parseMarketMakers(JSON.stringify(makers)); // the service refuses what this would
    const vars = {
      PIER_ROLE: 'market-makers',
      PIER_API_URL: web,
      WEB_ORIGIN: web,
      MARKET_CONTRACT: `${chain.network}=${market.contract}`,
      MARKET_MAKERS: JSON.stringify(makers),
    };
    writeFileSync(MAKERS_ENV_FILE, dev.envFile(vars), { mode: 0o600 });
    log(`wrote ${MAKERS_ENV_FILE} (it holds TEST secret keys)`);
    log('paste it into the market-makers service: Variables > Raw Editor');
    log(`charge page: ${seed.charge.url}`);
    return;
  }

  throw new Error('usage: npm run railway -- env --web https://<app> | seed --web https://<app>');
}

main().catch((err: unknown) => {
  console.error(`[railway] ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
