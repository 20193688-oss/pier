/* test-only.test.ts: a deployment built for the test tier alone (VITE_APP_TIER=test, the hosted
   testnet market) is flagged, so the dashboard stays on test and offers no switch to a live
   market that does not exist (src/lib/api/endpoints.ts `TEST_ONLY`). */
import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('TEST_ONLY', () => {
  it('is set by a build for the test tier', async () => {
    vi.stubEnv('VITE_APP_TIER', 'test');
    vi.resetModules();
    const m = await import('@/lib/api/endpoints');
    expect(m.TEST_ONLY).toBe(true);
    expect(m.APP_TIER).toBe('test');
  });

  it('is not set for a live build or one with no tier', async () => {
    for (const tier of ['live', '']) {
      vi.stubEnv('VITE_APP_TIER', tier);
      vi.resetModules();
      const m = await import('@/lib/api/endpoints');
      expect(m.TEST_ONLY).toBe(false);
    }
  });
});
