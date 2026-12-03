/* The window Pollar's Google sign-in runs in (the `openAuthUrl` hook of @pollar/core).

   Pollar's default opens a full tab and lets go of it: after Google, Pollar's own page («Already
   logged in», in English, white) stays up through a countdown before the tab closes itself. Here:
   - a small window centred over the app (on a phone, the browser opens it as a tab anyway);
   - while Pollar mints the sign-in address, the window shows the app's own night screen with
     «Opening Google…», written into it from here (an about:blank window is the app's origin);
   - the app keeps the window's handle and closes it the moment the sign-in settles (`closeOAuthWindow`),
     so Pollar's page shows for an instant at most;
   - the window's `opener` is cut before it leaves for Google, as Pollar's default does, so no page
     it reaches can reach back into the app. */
import type { AuthUrlOpener } from '@pollar/core';
import { BRAND } from '@/lib/brand';

/** What the waiting screen says, in the reader's language, from the translation files (set by the
    Pollar controller); until then the screen shows the brand alone. */
let copy: { lang: string; opening: string } | null = null;
let current: Window | null = null;

export function setOAuthWindowCopy(next: { lang: string; opening: string }): void {
  copy = next;
}

/** Closes the sign-in window if it is still open (the sign-in finished, failed or was cancelled). */
export function closeOAuthWindow(): void {
  const w = current;
  current = null;
  try {
    if (w && !w.closed) w.close();
  } catch {
    /* already gone */
  }
}

function cutOpener(w: Window): void {
  try {
    w.opener = null;
  } catch {
    /* a window that already left this origin keeps it read-only: nothing to cut from here */
  }
}

/** The app's night screen with the brand and one line, built with DOM calls (no markup parsing). */
function paintWaiting(w: Window): void {
  try {
    const d = w.document;
    if (copy) d.documentElement.lang = copy.lang;
    d.title = BRAND.name;
    const style = d.createElement('style');
    style.textContent = [
      'html,body{height:100%;margin:0}',
      'body{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;',
      'background:linear-gradient(180deg,#070b1f 0%,#0a1230 30%,#0d1a4a 60%,#0f2268 100%);',
      'color:#e8eeff;font:500 16px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
      '.brand{font-size:40px;font-weight:700;letter-spacing:-0.02em}',
      '.spin{width:28px;height:28px;border-radius:50%;border:3px solid rgba(232,238,255,.2);',
      'border-top-color:#7fd3ff;animation:s .8s linear infinite}',
      '@keyframes s{to{transform:rotate(360deg)}}',
      '@media (prefers-reduced-motion:reduce){.spin{animation:none}}',
    ].join('');
    d.head.append(style);
    const brand = d.createElement('div');
    brand.className = 'brand';
    brand.textContent = BRAND.name;
    const spin = d.createElement('div');
    spin.className = 'spin';
    spin.setAttribute('aria-hidden', 'true');
    const line = d.createElement('p');
    line.setAttribute('role', 'status');
    line.textContent = copy?.opening ?? '';
    d.body.replaceChildren(brand, spin, line);
  } catch {
    /* a browser that will not let us paint it: Google loads into a blank window instead */
  }
}

function features(): string {
  const width = 480;
  const height = 640;
  const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
  const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
  return `popup=yes,width=${width},height=${height},left=${left},top=${top}`;
}

export const openOAuthWindow: AuthUrlOpener = async ({ getUrl, signal }) => {
  closeOAuthWindow();
  // Opened before anything is awaited: popup blockers only honour the click's own tick.
  const w = window.open('about:blank', `${BRAND.shortName.toLowerCase()}-signin`, features());
  if (w) {
    current = w;
    paintWaiting(w);
    signal.addEventListener('abort', closeOAuthWindow, { once: true });
  }
  const url = await getUrl();
  if (!url) return closeOAuthWindow();
  if (w && !w.closed) {
    cutOpener(w);
    w.location.href = url;
  } else {
    // Blocked or closed by the person: Pollar's default, a tab of its own.
    window.open(url, '_blank', 'noopener,noreferrer');
  }
};
