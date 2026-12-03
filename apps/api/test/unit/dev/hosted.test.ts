/* hosted.test.ts: the dev market served from a host (Railway): the API's production environment
   built from the stack's state passes the service's own validation, and the market makers'
   settings refuse what they must. */
import { randomBytes } from 'node:crypto';
import { Keypair } from '@stellar/stellar-sdk';
import { describe, expect, it } from 'vitest';
import { loadConfig } from '@/config/env';
import { envFile, hostedApiEnv, parseMarketMakers, type HostedStack } from '@/dev/hosted';
import { devChain, newDevAccounts } from '@/dev/stellar-dev';

const WEB = 'https://pier-app-production.up.railway.app';

function stack(network: 'testnet' | 'local' = 'testnet'): HostedStack {
  return {
    chain: devChain(network),
    market: {
      contract: 'CDBJ5Q7PY5AK4PZIESJH2WTSQNXH4KTV73F2USCMFEASJEMUCSNLVUB5',
      startLedger: 6045016,
      tusd: {
        code: 'TUSD',
        issuer: Keypair.random().publicKey(),
        contract: 'CDBJ5Q7PY5AK4PZIESJH2WTSQNXH4KTV73F2USCMFEASJEMUCSNLVUB5',
      },
      feeBps: 30,
    },
    accounts: newDevAccounts(),
    dataEncryptionKey: randomBytes(32).toString('hex'),
  };
}

describe('hostedApiEnv', () => {
  it('builds an environment the API accepts in production', () => {
    const env = hostedApiEnv({ stack: stack(), webOrigin: WEB });
    const config = loadConfig({ ...env, DATABASE_URL: 'postgresql://u:p@db:5432/pier' });
    expect(config.nodeEnv).toBe('production');
    expect(config.cookieSecure).toBe(true);
    expect(config.dev.tools).toBe(false);
  });

  it('serves the API on the web origin (same origin: cookie and SEP-10)', () => {
    const env = hostedApiEnv({ stack: stack(), webOrigin: `${WEB}/` });
    expect(env).toMatchObject({
      NODE_ENV: 'production',
      HOST: '::',
      PORT: '4000',
      PUBLIC_API_URL: WEB,
      WEB_ORIGINS: WEB,
      SEP10_HOME_DOMAIN: 'pier-app-production.up.railway.app',
      CHECKOUT_URL: `${WEB}/pay`,
      COOKIE_SECURE: 'true',
      TRUST_PROXY: '2',
      APP_TIER: 'test',
    });
    expect(env.P2P_TESTNET_CONTRACT).toBe(
      'CDBJ5Q7PY5AK4PZIESJH2WTSQNXH4KTV73F2USCMFEASJEMUCSNLVUB5',
    );
  });

  it('leaves out the dev switches and the database (the host provides it)', () => {
    const env = hostedApiEnv({ stack: stack(), webOrigin: WEB });
    for (const name of [
      'DATABASE_URL',
      'DEV_TOOLS',
      'DEV_WALLET_SECRETS',
      'WEBHOOKS_ALLOW_INSECURE',
    ]) {
      expect(env, name).not.toHaveProperty(name);
    }
  });

  it('refuses an http origin and a market off testnet', () => {
    expect(() => hostedApiEnv({ stack: stack(), webOrigin: 'http://example.com' })).toThrow(
      /https/,
    );
    expect(() => hostedApiEnv({ stack: stack('local'), webOrigin: WEB })).toThrow(/testnet/);
  });
});

describe('parseMarketMakers', () => {
  const secret = Keypair.random().secret();
  const bot = { name: 'Andes Cambio', apiKey: 'pk_test_abc-DEF_123', spreadBps: 60, secret };
  const manual = { name: 'Pampa Cambio', apiKey: 'pk_test_xyz', spreadBps: 150 };

  it('reads bots (with a secret) and merchants it only prices', () => {
    expect(parseMarketMakers(JSON.stringify([bot, manual]))).toEqual([bot, manual]);
  });

  it('refuses what is not a list of test merchants', () => {
    expect(() => parseMarketMakers(undefined)).toThrow(/empty/);
    expect(() => parseMarketMakers('{')).toThrow(/JSON/);
    expect(() => parseMarketMakers('[]')).toThrow(/non-empty/);
    expect(() => parseMarketMakers(JSON.stringify([{ ...bot, apiKey: 'pk_live_x' }]))).toThrow(
      /pk_test/,
    );
    expect(() => parseMarketMakers(JSON.stringify([{ ...bot, secret: 'GABC' }]))).toThrow(/secret/);
    expect(() => parseMarketMakers(JSON.stringify([{ ...bot, spreadBps: 1.5 }]))).toThrow(
      /spreadBps/,
    );
    expect(() => parseMarketMakers(JSON.stringify([bot, bot]))).toThrow(/repeats/);
  });
});

describe('envFile', () => {
  it('quotes the values dotenv would split, keeps the rest bare', () => {
    expect(envFile({ A: 'plain', B: '[{"a":1}]', C: 'two words' })).toBe(
      `A=plain\nB='[{"a":1}]'\nC='two words'\n`,
    );
  });

  it('refuses a value it cannot write safely', () => {
    expect(() => envFile({ A: "it's" })).toThrow(/single quote/);
    expect(() => envFile({ A: 'a\nb' })).toThrow(/line break/);
  });
});
