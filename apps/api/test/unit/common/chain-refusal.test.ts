/* chain-refusal.test.ts: a transaction the network's simulation refuses reaches the client as an
   error it can act on, not as a 500 (src/common/error.filter.ts `chainRefusal`). */
import { describe, expect, it } from 'vitest';
import { ChainCallReverted } from '@/chain/chain-client.service';
import { chainRefusal } from '@/common/error.filter';

const refused = (name: string | null) => chainRefusal(new ChainCallReverted(name, 'HostError: …'));

describe('chainRefusal', () => {
  it('a wallet without that much of the token: insufficient_balance', () => {
    for (const name of ['TokenBalance', 'TokenTrustlineMissing']) {
      const e = refused(name);
      expect(e.status).toBe(400);
      expect(e.code).toBe('insufficient_balance');
    }
  });

  it('an account the network does not have: account_missing', () => {
    expect(refused('TokenAccountMissing')).toMatchObject({ status: 400, code: 'account_missing' });
  });

  it('any other refusal: invalid_state, naming it when known', () => {
    const named = refused('OrderNotOpen');
    expect(named).toMatchObject({ status: 409, code: 'invalid_state' });
    expect(named.message).toContain('OrderNotOpen');
    expect(refused(null)).toMatchObject({ status: 409, code: 'invalid_state' });
  });
});
