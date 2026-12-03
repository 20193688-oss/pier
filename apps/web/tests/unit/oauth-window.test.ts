/* oauth-window.test.ts: Pollar's Google sign-in runs in a small window the app paints while the
   address loads, cuts off from the app before it leaves, and closes once the sign-in settles
   (src/lib/wallet/oauth-window.ts). */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  closeOAuthWindow,
  openOAuthWindow,
  setOAuthWindowCopy,
} from '@/lib/wallet/oauth-window';

interface FakeNode {
  tag: string;
  className: string;
  textContent: string;
  attrs: Record<string, string>;
  setAttribute(k: string, v: string): void;
}

function fakePopup() {
  const node = (tag: string): FakeNode => ({
    tag,
    className: '',
    textContent: '',
    attrs: {},
    setAttribute(k, v) {
      this.attrs[k] = v;
    },
  });
  const head: FakeNode[] = [];
  let body: FakeNode[] = [];
  const popup = {
    closed: false,
    opener: {} as unknown,
    location: { href: 'about:blank' },
    close: vi.fn(() => {
      popup.closed = true;
    }),
    document: {
      title: '',
      documentElement: { lang: '' },
      createElement: node,
      head: { append: (n: FakeNode) => head.push(n) },
      body: {
        replaceChildren: (...n: FakeNode[]) => {
          body = n;
        },
      },
    },
  };
  return { popup, head: () => head, body: () => body };
}

function stubWindow(popup: unknown) {
  const open = vi.fn(() => popup);
  vi.stubGlobal('window', { open, screenX: 0, screenY: 0, outerWidth: 1280, outerHeight: 800 });
  return open;
}

const ctx = (url: string | null) => ({
  provider: 'google' as const,
  getUrl: vi.fn(async () => url),
  redirectUri: 'https://pier.example',
  signal: new AbortController().signal,
});

beforeEach(() => setOAuthWindowCopy({ lang: 'es', opening: 'Abriendo Google…' }));
afterEach(() => {
  closeOAuthWindow();
  vi.unstubAllGlobals();
});

describe('openOAuthWindow', () => {
  it('opens a small window, paints the waiting screen, then sends it to the sign-in address', async () => {
    const f = fakePopup();
    const open = stubWindow(f.popup);
    await openOAuthWindow(ctx('https://sdk.pollar.example/auth/google?x=1'));

    const [url, , features] = open.mock.calls[0] as unknown as [string, string, string];
    expect(url).toBe('about:blank');
    expect(features).toMatch(/popup=yes,width=480,height=640/);
    expect(f.popup.document.documentElement.lang).toBe('es');
    expect(f.body().map((n) => n.textContent)).toEqual(['Pier', '', 'Abriendo Google…']);
    expect(f.body()[2].attrs.role).toBe('status');
    expect(f.popup.opener).toBeNull();
    expect(f.popup.location.href).toBe('https://sdk.pollar.example/auth/google?x=1');
  });

  it('closes the window when the sign-in settles', async () => {
    const f = fakePopup();
    stubWindow(f.popup);
    await openOAuthWindow(ctx('https://sdk.pollar.example/auth/google'));
    closeOAuthWindow();
    expect(f.popup.close).toHaveBeenCalledOnce();
    closeOAuthWindow(); // twice is harmless
    expect(f.popup.close).toHaveBeenCalledOnce();
  });

  it('closes it when Pollar could not start the sign-in', async () => {
    const f = fakePopup();
    stubWindow(f.popup);
    await openOAuthWindow(ctx(null));
    expect(f.popup.close).toHaveBeenCalledOnce();
    expect(f.popup.location.href).toBe('about:blank');
  });

  it('closes it when the sign-in is cancelled', async () => {
    const f = fakePopup();
    stubWindow(f.popup);
    const abort = new AbortController();
    await openOAuthWindow({ ...ctx('https://sdk.pollar.example/auth/google'), signal: abort.signal });
    abort.abort();
    expect(f.popup.close).toHaveBeenCalledOnce();
  });

  it('falls back to a tab of its own when the window is blocked', async () => {
    const open = stubWindow(null);
    await openOAuthWindow(ctx('https://sdk.pollar.example/auth/google'));
    expect(open).toHaveBeenLastCalledWith(
      'https://sdk.pollar.example/auth/google',
      '_blank',
      'noopener,noreferrer',
    );
  });
});
