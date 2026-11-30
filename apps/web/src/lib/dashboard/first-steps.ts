/* The dashboard's first steps: what a new organization does first, as a short ordered list on the
   overview. Pier does not know whether an organization exchanges money (a merchant) or collects
   from its customers (a business), so the card has both lists, one per tab. Each step is done
   when the organization's own data says so; nothing here is stored on the server. The card is
   for organizations just starting: once either tab is done, it closes.

   What this device remembers (localStorage, per organization and tier, as the dashboard's data is):
   the tab last chosen, and whether the card was hidden or completed, so a finished card never
   loads its facts again. Pure apart from storage; tests/unit/first-steps.test.ts. */

export type FirstStepsTab = 'exchange' | 'collect';

export type FirstStepKey = 'wallet' | 'deposit' | 'methods' | 'offer' | 'charge' | 'connect';

/** What the organization already has, read from the dashboard's own lists. */
export interface FirstStepsFacts {
  wallets: number;
  /** Free liquidity across its wallets, in base units. */
  liquidity: bigint;
  methods: number;
  activeOffers: number;
  charges: number;
  webhooks: number;
}

export interface FirstStep {
  key: FirstStepKey;
  done: boolean;
  /** Where the step is done. */
  to: string;
  /** An optional step: it does not hold the card open. */
  optional: boolean;
}

export const FIRST_STEPS_TABS: readonly FirstStepsTab[] = ['exchange', 'collect'];

/** The steps of a tab, in order, each marked done from the facts. */
export function firstSteps(tab: FirstStepsTab, f: FirstStepsFacts): FirstStep[] {
  const wallet: FirstStep = {
    key: 'wallet',
    done: f.wallets > 0,
    to: '/dashboard/liquidity',
    optional: false,
  };
  if (tab === 'exchange')
    return [
      wallet,
      { key: 'deposit', done: f.liquidity > 0n, to: '/dashboard/liquidity', optional: false },
      { key: 'methods', done: f.methods > 0, to: '/dashboard/methods', optional: false },
      { key: 'offer', done: f.activeOffers > 0, to: '/dashboard/offers', optional: false },
    ];
  return [
    wallet,
    { key: 'charge', done: f.charges > 0, to: '/dashboard/charges', optional: false },
    { key: 'connect', done: f.webhooks > 0, to: '/dashboard/webhooks', optional: true },
  ];
}

/** Every step that holds the card open is done. */
export const firstStepsDone = (steps: readonly FirstStep[]) =>
  steps.every((s) => s.done || s.optional);

/** An organization that finished either tab is set up: the card is for those just starting. */
export const firstStepsFinished = (f: FirstStepsFacts) =>
  FIRST_STEPS_TABS.some((tab) => firstStepsDone(firstSteps(tab, f)));

/** The first step still to do: the one the card offers to start. */
export const nextStep = (steps: readonly FirstStep[]) => steps.find((s) => !s.done) ?? null;

const TAB_KEY = 'pier.dash.firstSteps.tab';
const stateKey = (org: string, tier: string) => `pier.dash.firstSteps.${org}.${tier}`;

const read = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (key: string, value: string) => {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* remembered for this page only */
  }
};

/** The tab this device chose last; the exchange tab until then. */
export const savedTab = (): FirstStepsTab => (read(TAB_KEY) === 'collect' ? 'collect' : 'exchange');
export const saveTab = (tab: FirstStepsTab) => write(TAB_KEY, tab);

/** The card was hidden or completed for this organization and tier on this device. */
export const firstStepsClosed = (org: string, tier: string) => read(stateKey(org, tier)) !== null;
export const closeFirstSteps = (org: string, tier: string, why: 'hidden' | 'done') =>
  write(stateKey(org, tier), why);
