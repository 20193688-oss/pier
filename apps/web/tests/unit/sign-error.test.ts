/* sign-error.test.ts: a wallet Pollar is still creating says so, in the reader's words, instead of
   the generic failure (src/components/wallet/SignFlow.tsx `signError`). */
import { describe, expect, it } from 'vitest';
import { CATALOGS } from '@/i18n';
import { signError } from '@/components/wallet/SignFlow';
import { WalletError } from '@/lib/wallet/types';

describe('signError', () => {
  for (const lang of ['es', 'en'] as const) {
    const common = CATALOGS[lang].common;
    it(`a wallet still being set up asks to wait (${lang})`, () => {
      expect(signError(common, new WalletError('failed', 'not_ready'))).toBe(common.wallet.notReady);
    });
    it(`any other wallet failure keeps the generic text (${lang})`, () => {
      expect(signError(common, new WalletError('failed', 'SOME_CODE'))).toBe(common.wallet.failed);
      expect(signError(common, new WalletError('rejected'))).toBe(common.wallet.rejected);
    });
  }
});
