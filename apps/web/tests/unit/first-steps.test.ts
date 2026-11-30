/* first-steps.test.ts: the dashboard's first-steps card (src/lib/dashboard/first-steps.ts): each
   tab's steps in order, ticked from the organization's data; an optional step never holds the
   card open; an organization that finished either tab does not get the card; the tab and the
   closed card are remembered per organization and tier. */
import { afterEach, beforeEach, test } from 'vitest';
import assert from 'node:assert/strict';
import {
  closeFirstSteps,
  firstSteps,
  firstStepsClosed,
  firstStepsDone,
  firstStepsFinished,
  nextStep,
  saveTab,
  savedTab,
  type FirstStepsFacts,
} from '@/lib/dashboard/first-steps';

const none: FirstStepsFacts = {
  wallets: 0,
  liquidity: 0n,
  methods: 0,
  activeOffers: 0,
  charges: 0,
  webhooks: 0,
};

class MemoryStorage {
  private data = new Map<string, string>();
  getItem(k: string) {
    return this.data.get(k) ?? null;
  }
  setItem(k: string, v: string) {
    this.data.set(k, String(v));
  }
  removeItem(k: string) {
    this.data.delete(k);
  }
}

beforeEach(() => {
  (globalThis as { localStorage?: unknown }).localStorage = new MemoryStorage();
});
afterEach(() => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
});

test('a new organization: four steps to exchange, three to collect, none done', () => {
  const exchange = firstSteps('exchange', none);
  assert.deepEqual(
    exchange.map((s) => s.key),
    ['wallet', 'deposit', 'methods', 'offer'],
  );
  assert.deepEqual(
    firstSteps('collect', none).map((s) => s.key),
    ['wallet', 'charge', 'connect'],
  );
  assert.ok(exchange.every((s) => !s.done));
  assert.equal(nextStep(exchange)?.key, 'wallet');
  assert.equal(nextStep(exchange)?.to, '/dashboard/liquidity');
  assert.equal(firstStepsDone(exchange), false);
});

test('steps tick from the data; the next one is the first still to do', () => {
  const facts = { ...none, wallets: 1, liquidity: 5n, methods: 2 };
  const steps = firstSteps('exchange', facts);
  assert.deepEqual(
    steps.map((s) => s.done),
    [true, true, true, false],
  );
  assert.equal(nextStep(steps)?.key, 'offer');
  assert.equal(firstStepsDone(firstSteps('exchange', { ...facts, activeOffers: 1 })), true);
});

test('the optional step never holds the collect tab open', () => {
  const steps = firstSteps('collect', { ...none, wallets: 1, charges: 1 });
  assert.equal(steps.find((s) => s.key === 'connect')?.optional, true);
  assert.equal(firstStepsDone(steps), true);
  assert.equal(nextStep(steps)?.key, 'connect');
});

test('the tab defaults to exchange and is remembered', () => {
  assert.equal(savedTab(), 'exchange');
  saveTab('collect');
  assert.equal(savedTab(), 'collect');
});

test('a closed card stays closed for that organization and tier only', () => {
  assert.equal(firstStepsClosed('org1', 'test'), false);
  closeFirstSteps('org1', 'test', 'hidden');
  assert.equal(firstStepsClosed('org1', 'test'), true);
  assert.equal(firstStepsClosed('org1', 'live'), false);
  assert.equal(firstStepsClosed('org2', 'test'), false);
});

test('without storage nothing breaks: the card shows and the tab is exchange', () => {
  delete (globalThis as { localStorage?: unknown }).localStorage;
  assert.equal(savedTab(), 'exchange');
  closeFirstSteps('org1', 'test', 'done');
  assert.equal(firstStepsClosed('org1', 'test'), false);
});

test('an organization that finished either tab is set up: the card is not for it', () => {
  assert.equal(firstStepsFinished(none), false);
  // A business: a wallet and a charge, no offers or payment methods.
  assert.equal(firstStepsFinished({ ...none, wallets: 1, charges: 3 }), true);
  // A merchant: everything to exchange, no charges.
  assert.equal(
    firstStepsFinished({ ...none, wallets: 1, liquidity: 1n, methods: 1, activeOffers: 1 }),
    true,
  );
  assert.equal(firstStepsFinished({ ...none, wallets: 1, liquidity: 1n }), false);
});
