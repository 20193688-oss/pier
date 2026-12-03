/* Welcome, sign-up and sign-in. The welcome says what the app is for, lists what it does (send,
   add money, pay by QR) as rows, and ends with two ways in (create an account, sign in). On a
   phone it opens on a night scene: Pier's logo draws itself in with Stellar's beside it and the
   pill «USDC on Stellar, no network fees», then a sheet slides up with the words and the way in
   (once per visit, never with reduced motion). The way in stays pinned to the foot of the phone's
   screen, so it shows on the first screen whatever the phone's height; the words scroll behind it. From a tablet up the logos and the pill head the
   words, and the brand panel (the symbol in a glass lens) sits on the right. Each way in opens a
   plain page with the form (src/components/wallet/SignIn.tsx), split in two from a tablet up. The
   screen stays on the route the person was going to, so after signing in they land there (a
   payment link opens the send screen). */
import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { useI18n } from '@/i18n';
import { Logo, LogoEntrance, LogoGlyph } from '@/components/ui/Logo';
import { StellarLogo } from '@/components/ui/StellarLogo';
import { Icon } from '@/components/ui/Icon';
import { SignIn, type AuthMode } from '@/components/wallet/SignIn';
import { LangToggle, ThemeToggle } from '@/components/layout/SiteFrame';
import { useSession } from '@/lib/session';
import { useClearErrors } from '@/components/ui/Toast';
import { playIntro } from '@/lib/intro';

export default function Welcome() {
  const { expired } = useSession();
  // A session that ended opens on the sign-in (its form says so). The errors it caused on the
  // screen left behind ("could not load your balance") are not this screen's: they go.
  const [mode, setMode] = useState<AuthMode | null>(expired ? 'signin' : null);
  const clearErrors = useClearErrors();
  useEffect(() => {
    if (expired) clearErrors();
  }, [expired, clearErrors]);
  if (mode) return <Auth mode={mode} onMode={setMode} onBack={() => setMode(null)} />;
  return <Intro onMode={setMode} />;
}

/** The brand panel of the welcome on a wide screen (on the right): the symbol in a glass lens. */
function AuraPanel() {
  return (
    <div className="tone-dark aura-card m-4 hidden flex-col overflow-hidden rounded-[32px] p-10 text-ink md:flex">
      <div className="flex flex-1 items-center justify-center">
        <span className="glass-lens size-[min(300px,60%)] max-w-[300px]">
          <LogoGlyph size={140} />
        </span>
      </div>
    </div>
  );
}

const FEATURE_ICONS = ['send', 'plus', 'scan'] as const;

/** What the app does, a row each: its glyph, its name and one line. */
function Features() {
  const { t } = useI18n();
  return (
    <ul className="flex flex-col gap-2.5" role="list">
      {t.app.welcome.features.map((f, i) => (
        <li key={f.title} className="glass flex items-center gap-3.5 rounded-[20px] px-4 py-3.5">
          <span className="icon-tile" aria-hidden="true">
            <Icon name={FEATURE_ICONS[i] ?? 'send'} size={19} />
          </span>
          <span className="flex min-w-0 flex-col">
            <b className="font-semibold">{f.title}</b>
            <span className="text-[0.875rem] text-ink-3">{f.body}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Pier's logo and Stellar's, side by side: Pier first and larger, a hairline between them. On
    the phone it draws itself in (`intro`). */
function Lockup({ size, intro = false }: { size: number; intro?: boolean }) {
  return (
    <span className="flex items-center gap-3.5 text-ink">
      {intro ? <LogoEntrance size={size} className="block" /> : <Logo size={size} className="block" />}
      <span
        className={`lockup-rule ${intro ? 'intro-rule' : ''}`}
        style={{ height: Math.round(size * 0.65) }}
        aria-hidden="true"
      />
      <span className={`flex ${intro ? 'intro-stellar' : ''}`}>
        <StellarLogo height={Math.round(size * 0.37)} />
      </span>
    </span>
  );
}

/** «USDC on Stellar, no network fees», the pill under the logos. */
function Badge({ onPage = false, className = '' }: { onPage?: boolean; className?: string }) {
  const { t } = useI18n();
  return (
    <p className={`night-pill ${onPage ? 'on-page' : ''} ${className}`}>
      <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden="true">
        <path d="M8 1l1.6 4.9H15l-4.2 3 1.6 4.9L8 10.8 3.6 13.8l1.6-4.9L1 5.9h5.4z" fill="currentColor" />
      </svg>
      {t.app.welcome.badge}
    </p>
  );
}

function Intro({ onMode }: { onMode: (m: AuthMode) => void }) {
  const { t } = useI18n();
  const w = t.app.welcome;
  const a = t.common.wallet;
  // Decided once, on the first render: the welcome met again in the same visit is already in place.
  const [intro] = useState(() => playIntro('welcome'));
  const buttons = (
    <>
      <button type="button" className="btn btn-ink btn-lg w-full" onClick={() => onMode('signup')}>
        {a.createAccount}
      </button>
      <button type="button" className="btn btn-line btn-lg w-full" onClick={() => onMode('signin')}>
        {a.signIn}
      </button>
    </>
  );
  return (
    <>
      {/* From a tablet up: the logos, the words, what the app does and the way in, with the brand
          panel on the right. */}
      <div className="hidden min-h-dvh md:grid md:grid-cols-[minmax(440px,1fr)_minmax(0,1fr)]">
        <div className="flex flex-col px-12 py-8 lg:px-16">
          <div className="flex items-center justify-between gap-1">
            <Lockup size={32} />
            <span className="flex items-center gap-1">
              <LangToggle />
              <ThemeToggle />
            </span>
          </div>
          <div className="flex max-w-[520px] flex-1 flex-col justify-center-safe gap-8 py-8">
            <div>
              <Badge onPage />
              <h1 className="display mt-5 text-[clamp(2.4rem,4.4vw,3.5rem)]">{w.title}</h1>
              <p className="mt-4 text-[1.125rem] text-ink-2">{w.lede}</p>
            </div>
            <Features />
            <div className="flex max-w-sm flex-col gap-3">{buttons}</div>
          </div>
        </div>
        <AuraPanel />
      </div>
      {/* Phone: a night scene with the logos and the pill (drawn in the first time), then a sheet
          slides up with the words and what the app does; the way in is pinned to the screen's
          foot. `overflow-clip`, not hidden: a hidden overflow would stop the pinning. The negative
          margin takes back the frame's bottom padding, so the sheet reaches the screen's edge. */}
      <div
        className={`night-scene -mb-[calc(16px+env(safe-area-inset-bottom,0px))] flex flex-1 flex-col overflow-clip md:hidden ${intro ? '' : 'no-intro'}`}
      >
        <div className="tone-dark relative px-5 pt-3 pb-12 text-ink">
          <svg
            aria-hidden="true"
            viewBox="0 0 390 300"
            preserveAspectRatio="xMidYMid slice"
            className="pointer-events-none absolute inset-0 size-full"
          >
            <g fill="#C4F5FF">
              <circle className="twinkle" cx="40" cy="70" r="1.3" />
              <circle className="twinkle" cx="110" cy="40" r="1" style={{ animationDelay: '1s' }} />
              <circle className="twinkle" cx="330" cy="54" r="1.5" style={{ animationDelay: '2s' }} />
              <circle className="twinkle" cx="24" cy="190" r="1.2" style={{ animationDelay: '1.6s' }} />
            </g>
            <polyline
              className="intro-line"
              pathLength={1}
              points="250,262 286,236 316,258 350,228"
              fill="none"
              stroke="#5ED8FF"
              strokeOpacity="0.7"
            />
            <g fill="#C4F5FF">
              <circle cx="286" cy="236" r="2.2" />
              <circle cx="316" cy="258" r="1.8" />
              <circle cx="350" cy="228" r="2.4" />
            </g>
          </svg>
          <div className="relative flex justify-end">
            <span className="flex items-center gap-1">
              <LangToggle />
              <ThemeToggle />
            </span>
          </div>
          <div className="intro-settle relative mt-6 flex flex-col items-center gap-4">
            <Lockup size={52} intro />
            <Badge className="intro-sheet-in" />
          </div>
        </div>
        <div className="intro-sheet relative -mt-7 flex flex-1 flex-col rounded-t-[28px] bg-paper px-5 pt-7">
          <div className="intro-sheet-in">
            <h1 className="display text-[clamp(2rem,9vw,2.4rem)]">{w.title}</h1>
            <p className="mt-3 text-[1.0625rem] text-ink-2">{w.lede}</p>
          </div>
          <div className="intro-sheet-in mt-6">
            <Features />
          </div>
          <div
            data-testid="welcome-way-in"
            className="welcome-way-in intro-sheet-in sticky bottom-0 z-10 -mx-5 mt-auto flex flex-col gap-2 px-5 pt-6 pb-[calc(16px+env(safe-area-inset-bottom,0px))]"
          >
            {buttons}
          </div>
        </div>
      </div>
    </>
  );
}

function Auth({
  mode,
  onMode,
  onBack,
}: {
  mode: AuthMode;
  onMode: (m: AuthMode) => void;
  onBack: () => void;
}) {
  const { t } = useI18n();
  const a = t.common.wallet;
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const signup = mode === 'signup';
  return (
    <div className="flex flex-1 flex-col md:grid md:min-h-dvh md:grid-cols-[minmax(440px,1fr)_minmax(0,1fr)]">
      <div className="flex flex-1 flex-col px-5 pt-3 md:px-12 md:py-8 lg:px-16">
        <div className="flex items-center justify-between">
          <button
            type="button"
            className="btn btn-orb btn-icon -ml-1.5"
            onClick={onBack}
            aria-label={t.app.back}
          >
            <Icon name="back" size={20} />
          </button>
          <span className="flex items-center gap-1">
            <LangToggle />
            <ThemeToggle />
          </span>
        </div>
        <div className="flex flex-col md:my-auto md:w-full md:max-w-[440px]">
          <div className="mt-8 md:mt-0">
            <LogoGlyph size={40} className="text-ink" />
          </div>
          <h1 className="mt-5 text-[1.875rem]">{signup ? a.signUpTitle : a.signInTitle}</h1>
          <p className="mt-2 text-ink-2">{signup ? a.signUpBody : a.signInBody}</p>
          <div className="mt-7">
            {/* A new instance per mode: switching starts the form over. */}
            <SignIn
              key={mode}
              variant="app"
              mode={mode}
              onSignedIn={() => {
                if (pathname.replace(/\/+$/, '') === '/app/welcome')
                  navigate('/app', { replace: true });
              }}
            />
          </div>
        </div>
        <p className="mt-auto pt-10 pb-2 text-center text-ink-2 md:mt-0 md:max-w-[440px] md:text-left">
          {signup ? a.haveAccount : a.noAccount}{' '}
          <button
            type="button"
            className="font-semibold text-ink underline underline-offset-4"
            onClick={() => onMode(signup ? 'signin' : 'signup')}
          >
            {signup ? a.signIn : a.createAccount}
          </button>
        </p>
      </div>
      <AuraPanel />
    </div>
  );
}
