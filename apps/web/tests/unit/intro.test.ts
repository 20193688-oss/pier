/* intro.test.ts: the landing's and the welcome's entrance plays once per visit, never with reduced
   motion (src/lib/intro.ts). */
import { describe, expect, it } from 'vitest';
import { playIntro } from '@/lib/intro';

function memory() {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => m.get(k) ?? null,
    setItem: (k: string, v: string) => void m.set(k, v),
  };
}

describe('playIntro', () => {
  it('plays the first time in a visit, not after', () => {
    const storage = memory();
    expect(playIntro('landing', { storage, reducedMotion: false })).toBe(true);
    expect(playIntro('landing', { storage, reducedMotion: false })).toBe(false);
  });
  it('keeps each entrance apart', () => {
    const storage = memory();
    expect(playIntro('landing', { storage, reducedMotion: false })).toBe(true);
    expect(playIntro('welcome', { storage, reducedMotion: false })).toBe(true);
  });
  it('never plays with reduced motion, and does not use it up', () => {
    const storage = memory();
    expect(playIntro('landing', { storage, reducedMotion: true })).toBe(false);
    expect(playIntro('landing', { storage, reducedMotion: false })).toBe(true);
  });
  it('plays when storage is blocked', () => {
    const storage = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(playIntro('landing', { storage, reducedMotion: false })).toBe(true);
  });
});
