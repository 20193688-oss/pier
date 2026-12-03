/**
 * The hosted test market's market makers (Railway's market-makers service; `PIER_ROLE=market-makers`
 * in deploy/api/Dockerfile): what `npm run dev:stack` does for its merchants, against a public API.
 *
 *   - one simulated-merchant bot (the SDK's) per merchant with a secret: it accepts, marks paid
 *     and releases its orders a few seconds later; restarted 5 s after it exits;
 *   - every minute, every merchant's offers repriced from the live references, each with its
 *     own spread (a bot's offers last 15 minutes, so without this the market empties).
 *
 * Environment (written by `npm run railway -- seed`): PIER_API_URL and WEB_ORIGIN (the app's
 * public origin), MARKET_CONTRACT (`testnet=C...`), MARKET_MAKERS (JSON: name, apiKey
 * `pk_test_...`, spreadBps, and secret for a bot). TEST keys only; secrets are never logged.
 */
import { spawn, type ChildProcess } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { MarketMaker } from '@pier/api/dev';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BOT_ENTRY = join(ROOT, 'packages', 'sdk', 'dist', 'bot', 'simulated-merchant.js');
const PRICE_EVERY_MS = 60_000;

function log(message: string): void {
  console.log(`[market-makers] ${message}`);
}

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is missing`);
  return value;
}

async function main(): Promise<void> {
  const dev = await import('@pier/api/dev');
  const apiUrl = new URL(required('PIER_API_URL')).origin;
  const webOrigin = new URL(required('WEB_ORIGIN')).origin;
  const contract = required('MARKET_CONTRACT');
  if (!/^testnet=C[A-Z2-7]{55}$/.test(contract)) {
    throw new Error('MARKET_CONTRACT must be testnet=C... (the hosted market is testnet only)');
  }
  const makers: MarketMaker[] = dev.parseMarketMakers(process.env.MARKET_MAKERS);

  let stopping = false;
  const bots = new Map<string, ChildProcess>();
  const startBot = (m: MarketMaker & { secret: string }): void => {
    if (stopping) return;
    const bot = spawn(process.execPath, [BOT_ENTRY], {
      cwd: ROOT,
      env: {
        PATH: process.env.PATH,
        PIER_API_URL: apiUrl,
        PIER_API_KEY: m.apiKey,
        BOT_SECRET: m.secret,
        MARKET_CONTRACT: contract,
        BOT_NAME: m.name,
        PAY_DELAY_SECONDS: '5',
        RELEASE_DELAY_SECONDS: '5',
        POLL_SECONDS: '3',
      },
      stdio: ['ignore', 'inherit', 'inherit'],
    });
    bots.set(m.name, bot);
    bot.once('exit', (code) => {
      if (stopping) return;
      log(`${m.name}'s bot exited (${code}): restarting it in 5 s`);
      setTimeout(() => startBot(m), 5_000);
    });
  };
  for (const m of makers) {
    if (m.secret) startBot({ ...m, secret: m.secret });
  }
  log(
    `${bots.size} bot(s) on: ${[...bots.keys()].join(', ') || 'none'}; ` +
      `${makers.length} merchant(s) repriced every ${PRICE_EVERY_MS / 1000} s`,
  );

  const feed = new dev.PriceFeed({ log });
  const api = new dev.DevApi(apiUrl, webOrigin);
  let pricing = false;
  const reprice = async (): Promise<void> => {
    if (pricing || stopping) return;
    pricing = true;
    try {
      await feed.refresh();
      const total = { priced: 0, kept: 0, failed: 0 };
      for (const m of makers) {
        const r = await dev
          .refreshOfferPrices(api, m.apiKey, feed, m.spreadBps)
          .catch((err: unknown) => {
            log(`${m.name}: offers not repriced: ${String(err)}`);
            return { priced: 0, kept: 0, failed: 1 };
          });
        total.priced += r.priced;
        total.kept += r.kept;
        total.failed += r.failed;
      }
      log(
        `${feed.describe()} | ${total.priced} repriced, ${total.kept} kept, ${total.failed} failed`,
      );
    } catch (err) {
      log(`prices not refreshed (next try in ${PRICE_EVERY_MS / 1000} s): ${String(err)}`);
    } finally {
      pricing = false;
    }
  };
  await reprice();
  const timer = setInterval(() => void reprice(), PRICE_EVERY_MS);

  const stop = (signal: string): void => {
    if (stopping) return;
    stopping = true;
    log(`stopping (${signal})`);
    clearInterval(timer);
    for (const bot of bots.values()) bot.kill('SIGTERM');
    setTimeout(() => process.exit(0), 3_000).unref();
  };
  process.on('SIGTERM', () => stop('SIGTERM'));
  process.on('SIGINT', () => stop('SIGINT'));
}

main().catch((err: unknown) => {
  console.error(`[market-makers] ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
});
