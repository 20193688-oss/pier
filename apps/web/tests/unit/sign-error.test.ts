/* sign-error.test.ts: a wallet Pollar is still creating says so, in the reader's words, instead of
   the generic failure (src/components/wallet/SignFlow.tsx `signError`). */
import { describe, expect, it } from 'vitest';
import { CATALOGS } from '@/i18n';
import { signError } from '@/components/wallet/SignFlow';
import { WalletError } from '@/lib/wallet/types';
import { ApiError } from '@/lib/api/client';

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

describe('signError: what the API refuses before anything is signed', () => {
  for (const lang of ['es', 'en'] as const) {
    const common = CATALOGS[lang].common;
    it(`a wallet without that balance, or not active yet, says so (${lang})`, () => {
      expect(signError(common, new ApiError(400, 'insufficient_balance', 'x'))).toBe(
        common.errors.insufficientBalance,
      );
      expect(signError(common, new ApiError(400, 'account_missing', 'x'))).toBe(
        common.errors.accountMissing,
      );
      expect(signError(common, new ApiError(500, 'internal_error', 'x'))).toBe(common.errors.generic);
    });
  }
});
