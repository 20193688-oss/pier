/* The home page. It opens on a night scene, in either theme: Pier's logo draws itself in, Stellar's
   slides in beside it (the market runs on Stellar), and the page rises with the product's own
   screens, an order in the app beside the title. The rest follows the reader's theme: why it
   exists, on a Marea band (no Stellar ramp for soles in Peru), how a purchase works (each step on
   the app screen it happens on), the payments app (what you can do, as the app's own picker), how
   each payment is protected, merchants (their offers in the dashboard), businesses and developers
   (their charges and a charge created through the API), the questions people ask first, and the
   way in. The screens are captures of the demo (public/landing/<lang>/), in the reader's
   language. */
import { useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { fmt, useDocumentMeta, useI18n } from '@/i18n';
import { Icon, type IconName } from '@/components/ui/Icon';
import { Logo, LogoEntrance } from '@/components/ui/Logo';
import { StellarLogo } from '@/components/ui/StellarLogo';
import { playIntro } from '@/lib/intro';

type Shot = 'home' | 'amount' | 'order' | 'done' | 'activity' | 'offers' | 'charges';

/** One of the app's screens in a phone. */
function Phone({
  shot,
  className = '',
  eager = false,
}: {
  shot: Shot;
  className?: string;
  eager?: boolean;
}) {
  const { t, lang } = useI18n();
  return (
    <div className={`phone ${className}`}>
      <img
        src={`/landing/${lang}/${shot}.webp`}
        alt={t.landing.shots[shot]}
        width={600}
        height={1298}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
      />
    </div>
  );
}

/** One of the dashboard's screens in a browser window. */
function Browser({ shot, className = '' }: { shot: 'offers' | 'charges'; className?: string }) {
  const { t, lang } = useI18n();
  return (
    <div className={`shot-frame min-w-0 ${className}`}>
      <div className="flex gap-2 border-b border-line px-4 py-2.5" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <span key={i} className="size-2.5 rounded-full bg-[var(--line-2)]" />
        ))}
      </div>
      <img
        src={`/landing/${lang}/panel-${shot}.webp`}
        alt={t.landing.shots[shot]}
        width={1600}
        height={1000}
        loading="lazy"
        decoding="async"
      />
    </div>
  );
}

/** The night sky behind the hero: stars, a constellation drawn in, the pier's waterline. */
function Sky() {
  const stars: [number, number, number][] = [
    [140, 110, 1.6],
    [290, 60, 1.2],
    [430, 200, 1.3],
    [640, 80, 1.1],
    [1060, 70, 1.5],
    [1220, 180, 1.2],
    [1340, 70, 1.8],
    [80, 330, 1.1],
    [1390, 360, 1.3],
  ];
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 900"
      preserveAspectRatio="xMidYMid slice"
      className="pointer-events-none absolute inset-0 size-full"
    >
      <g fill="#C4F5FF">
        {stars.map(([cx, cy, r], i) => (
          <circle
            key={i}
            className="twinkle"
            cx={cx}
            cy={cy}
            r={r}
            style={{ animationDelay: `${(i * 0.45) % 3}s` }}
          />
        ))}
      </g>
      <g className="hidden lg:inline">
        <polyline
          className="intro-line"
          pathLength={1}
          points="560,250 720,180 880,236 1020,150 1180,214 1330,140"
          fill="none"
          stroke="#5ED8FF"
          strokeWidth="1.1"
          strokeOpacity="0.55"
        />
        <g fill="#C4F5FF">
          <circle cx="720" cy="180" r="2.6" />
          <circle cx="880" cy="236" r="2.2" />
          <circle cx="1020" cy="150" r="3" />
          <circle cx="1180" cy="214" r="2.4" />
          <circle cx="1330" cy="140" r="2.8" />
        </g>
      </g>
      <line x1="0" y1="780" x2="1440" y2="780" stroke="#5ED8FF" strokeOpacity="0.32" />
      <g stroke="#5ED8FF" strokeOpacity="0.1">
        <line x1="120" y1="806" x2="1320" y2="806" />
        <line x1="280" y1="832" x2="1160" y2="832" />
        <line x1="440" y1="858" x2="1000" y2="858" />
      </g>
    </svg>
  );
}

/** The entrance: Pier draws itself in, Stellar slides in beside it, then both lift away. */
function Entrance() {
  return (
    <div
      className="intro-out pointer-events-none absolute inset-x-0 top-0 z-10 flex h-[min(100%,calc(100svh-4rem))] items-center justify-center text-white"
      aria-hidden="true"
    >
      <span className="flex items-center gap-5 sm:gap-8">
        <LogoEntrance size={104} className="block h-auto w-[clamp(9rem,26vw,17rem)]" />
        <span className="lockup-rule intro-rule h-[clamp(3rem,6vw,4.75rem)]" />
        <span className="intro-stellar block w-[clamp(6rem,11vw,10rem)]">
          <StellarLogo height={40} className="block h-auto w-full" />
        </span>
      </span>
    </div>
  );
}

const TRUST_ICONS: IconName[] = ['lock', 'clock', 'users', 'list'];
const APP_ICONS: IconName[] = ['send', 'qr', 'bank', 'link'];

/** A section's heading block: a title and its lede. */
function Heading({
  id,
  title,
  lede,
  size = 'lg',
}: {
  id: string;
  title: string;
  lede?: ReactNode;
  size?: 'lg' | 'md';
}) {
  return (
    <div className="max-w-[40rem]">
      <h2
        id={id}
        className={`${size === 'lg' ? 'text-[clamp(2rem,4.2vw,3.1rem)]' : 'text-[clamp(1.85rem,3.4vw,2.75rem)]'} leading-[1.08]`}
      >
        {title}
      </h2>
      {lede && <p className="mt-4 text-[1.0625rem] text-ink-2 sm:text-[1.125rem]">{lede}</p>}
    </div>
  );
}

/** The four things the app does, as the app's own picker, in a phone. */
function AppPicker() {
  const { t } = useI18n();
  const a = t.landing.app;
  return (
    <div className="phone w-[19rem] max-w-full">
      <div className="phone-screen flex flex-col gap-4 bg-[var(--page)] px-4 py-6">
        <h3 className="text-[1.3rem]">{a.pick.title}</h3>
        <ul className="flex flex-col gap-2.5" role="list">
          {a.points.map((p, i) => (
            <li
              key={p.title}
              className="flex items-center gap-3 rounded-[16px] border border-line bg-sheet p-3"
            >
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-well text-[var(--primary)]">
                <Icon name={APP_ICONS[i] ?? 'send'} size={17} />
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <b className="text-[0.875rem] font-semibold">{p.title}</b>
                <span className="text-[0.75rem] leading-snug text-ink-3">{p.body}</span>
              </span>
              <Icon name="chevronRight" size={16} className="shrink-0 text-ink-3" />
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function LandingPage() {
  const { t } = useI18n();
  const l = t.landing;
  useDocumentMeta(l.metaTitle, l.metaDescription);
  // Decided once, on the first render: a return in the same visit finds the page in place.
  const [intro] = useState(() => playIntro('landing'));
  return (
    <div className={intro ? '' : 'no-intro'}>
      <section aria-labelledby="hero-h" className="tone-dark night-scene relative overflow-hidden text-ink">
        <Sky />
        {intro && <Entrance />}
        <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-6 pt-14 pb-24 sm:px-8 md:pt-16 lg:grid-cols-2 lg:pb-28">
          <div className="intro-rise flex flex-col items-start gap-6">
            <p className="night-pill">
              <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
                <circle cx="8" cy="8" r="3" fill="#5ED8FF" />
                <circle cx="8" cy="8" r="6.5" fill="none" stroke="#5ED8FF" strokeOpacity="0.5" />
              </svg>
              {l.eyebrow}
            </p>
            <h1 id="hero-h" className="display text-[clamp(2.6rem,5.4vw,3.9rem)]">
              {l.hero.title}
            </h1>
            <p className="max-w-[34rem] text-[1.0625rem] text-ink-2 sm:text-[1.125rem]">{l.hero.body}</p>
            <div className="flex flex-wrap gap-3">
              <Link to="/app" className="btn btn-ink btn-lg">
                {l.hero.open}
              </Link>
              <Link to="/dashboard" className="btn btn-line btn-lg">
                {l.hero.merchant}
              </Link>
            </div>
            <p className="mt-3 max-w-[34rem] text-[0.875rem] text-ink-3">{l.hero.rails}</p>
          </div>
          <figure className="intro-rise-2 relative mx-auto flex w-full max-w-[34rem] flex-col items-center gap-5 lg:block lg:h-[40rem]">
            <Phone
              shot="home"
              className="absolute top-16 left-[4%] hidden w-[14.5rem] opacity-55 lg:block"
            />
            <Phone shot="order" eager className="w-[17rem] lg:absolute lg:top-0 lg:right-[6%]" />
            <p className="flex max-w-[16rem] items-center gap-2.5 rounded-[16px] border border-[rgb(94_216_255/0.35)] bg-[rgb(11_16_41/0.85)] px-4 py-3 text-[0.8125rem] leading-snug text-[#E6EEFF] lg:absolute lg:bottom-24 lg:left-0">
              <Icon name="lock" size={18} className="shrink-0 text-[#5ED8FF]" />
              {l.slip.locked}
            </p>
            <figcaption className="text-center text-[0.8125rem] text-ink-3 lg:absolute lg:inset-x-0 lg:bottom-0">
              {l.slip.caption}
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="tone-dark night-band text-ink">
        <p className="mx-auto max-w-5xl px-6 py-16 text-center text-[clamp(1.4rem,3vw,2.15rem)] leading-[1.32] font-medium tracking-[-0.015em] sm:px-8 md:py-20">
          {l.hero.why}
        </p>
      </section>

      <section aria-labelledby="how-h">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-8 md:py-28">
          <Heading id="how-h" title={l.how.title} lede={l.how.lede} />
          <ol className="mt-12 grid gap-10 md:grid-cols-3 md:gap-7">
            {l.how.steps.map((step, i) => (
              <li key={step.title} className="flex flex-col gap-5">
                <div className="phone-stage">
                  <Phone shot={(['amount', 'order', 'done'] as const)[i] ?? 'amount'} />
                </div>
                <div className="flex flex-col gap-2">
                  <p className="flex flex-wrap items-baseline gap-x-3">
                    <span className="text-[0.9375rem] font-semibold text-[var(--primary)]">
                      {fmt(l.how.stepLabel, { n: i + 1 })}
                    </span>
                    <span className="text-[1.375rem] font-medium tracking-[-0.02em]">{step.title}</span>
                  </p>
                  <p className="text-[0.9375rem] text-ink-2">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <p className="mt-10 max-w-[46rem] text-[0.9375rem] text-ink-2">{l.how.sell}</p>
        </div>
      </section>

      <section aria-labelledby="app-h" className="rule-top overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-6 py-20 sm:px-8 md:py-28 lg:grid-cols-2">
          <div className="flex flex-col items-start gap-6">
            <Heading id="app-h" title={l.app.title} lede={l.app.body} />
            <Link to="/app" className="btn btn-ink btn-lg">
              {l.app.cta}
            </Link>
          </div>
          <div className="relative flex justify-center lg:h-[40rem]">
            <Phone shot="activity" className="absolute top-16 right-0 hidden w-[14rem] opacity-60 lg:block" />
            <div className="lg:absolute lg:top-0 lg:left-[8%]">
              <AppPicker />
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="trust-h" className="rule-top">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-8 md:py-28">
          <Heading id="trust-h" title={l.trust.title} />
          <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" role="list">
            {l.trust.items.map((it, i) => (
              <li key={it.title} className="sheet flex flex-col gap-3.5 p-7">
                <span
                  className="grid size-12 place-items-center rounded-[14px] bg-well text-[var(--primary)]"
                  aria-hidden="true"
                >
                  <Icon name={TRUST_ICONS[i] ?? 'lock'} size={22} />
                </span>
                <h3 className="text-[1.1875rem]">{it.title}</h3>
                <p className="text-[0.9375rem] text-ink-2">{it.body}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <div className="rule-top overflow-hidden">
        <section id="merchants" aria-labelledby="merchants-h" className="scroll-mt-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-20 pb-12 sm:px-8 md:pt-28 lg:grid-cols-[5fr_7fr]">
            <div className="flex flex-col items-start gap-6">
              <Heading id="merchants-h" title={l.merchants.title} lede={l.merchants.body} size="md" />
              <ul className="flex flex-col gap-3" role="list">
                {l.merchants.points.map((p) => (
                  <li key={p} className="flex gap-3 text-[0.9375rem] text-ink-2">
                    <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary text-on-primary">
                      <Icon name="check" size={12} strokeWidth={3} />
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
              <Link to="/dashboard" className="btn btn-ink btn-lg">
                {l.merchants.cta}
              </Link>
            </div>
            <Browser shot="offers" />
          </div>
        </section>

        <section id="business" aria-labelledby="business-h" className="scroll-mt-20">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-6 pt-12 pb-24 sm:px-8 md:pb-32 lg:grid-cols-[7fr_5fr]">
            <div className="flex flex-col items-start gap-6 lg:order-2">
              <Heading id="business-h" title={l.business.title} lede={l.business.body} size="md" />
              <dl className="flex w-full flex-col gap-4">
                {l.business.points.map((p) => (
                  <div key={p.title}>
                    <dt className="font-semibold">{p.title}</dt>
                    <dd className="mt-1 text-[0.9375rem] text-ink-2">{p.body}</dd>
                  </div>
                ))}
              </dl>
              <Link to="/docs" className="btn btn-soft btn-lg">
                {l.business.cta}
              </Link>
            </div>
            <div className="relative min-w-0 lg:order-1 lg:pb-40">
              <Browser shot="charges" />
              <figure className="shot-frame mt-5 min-w-0 lg:absolute lg:right-[-1rem] lg:bottom-0 lg:mt-0 lg:w-[27rem]">
                <figcaption className="flex items-center gap-2 border-b border-line bg-well px-4 py-2.5 text-[0.8125rem]">
                  <span className="rounded-[6px] bg-ok-soft px-1.5 py-0.5 font-mono text-[0.75rem] font-semibold text-ok">
                    POST
                  </span>
                  <code className="truncate text-ink-2">/v1/p2p/charges</code>
                  <span className="flex-1" />
                  <span className="hidden text-ink-3 sm:inline">{l.business.codeLabel}</span>
                </figcaption>
                <pre className="overflow-x-auto px-4 py-3 text-[0.75rem] leading-relaxed text-ink-2">
                  <code>{`curl "$PIER_API_URL/v1/p2p/charges" \\
  -H "Authorization: Bearer $PIER_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "currency": "PEN",
    "fiatAmount": "120.00",
    "network": "testnet",
    "token": "USDC",
    "recipient": "acc_...",
    "description": "Pedido #1042"
  }'`}</code>
                </pre>
                <p className="border-t border-line bg-well px-4 py-2 text-[0.75rem] font-medium text-ink-3">
                  {l.business.response}
                </p>
                <pre className="overflow-x-auto px-4 py-3 text-[0.75rem] leading-relaxed text-ink-2">
                  <code>{`{ "id": "ch_...", "url": ".../c/ch_...",
  "status": "open", ... }`}</code>
                </pre>
              </figure>
            </div>
          </div>
        </section>
      </div>

      <section aria-labelledby="faq-h" className="rule-top">
        <div className="mx-auto grid max-w-6xl gap-10 px-6 py-20 sm:px-8 md:py-28 lg:grid-cols-[1fr_1.6fr]">
          <Heading id="faq-h" title={l.faq.title} size="md" />
          <div className="flex flex-col border-t border-line">
            {l.faq.items.map((f) => (
              <details key={f.q} className="group border-b border-line py-5">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[1.0625rem] font-medium">
                  {f.q}
                  <Icon
                    name="chevron"
                    className="shrink-0 text-ink-3 transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="mt-3 text-ink-2">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="closing-h" className="rule-top">
        <div className="mx-auto max-w-6xl px-6 py-20 sm:px-8 md:py-24">
          <div className="flex flex-col items-center gap-5 rounded-[24px] border border-line bg-sheet bg-[radial-gradient(70%_120%_at_50%_0%,rgb(94_216_255/0.18),transparent_70%)] px-6 py-16 text-center shadow-[var(--shadow-sheet)]">
            <Logo size={44} />
            <h2 id="closing-h" className="mt-2 text-[clamp(2rem,4.2vw,3.1rem)] leading-[1.08]">
              {l.closing.title}
            </h2>
            <p className="max-w-[34rem] text-[1.0625rem] text-ink-2">{l.closing.body}</p>
            <div className="mt-2 flex flex-wrap justify-center gap-3">
              <Link to="/app" className="btn btn-ink btn-lg">
                {l.hero.open}
              </Link>
              <Link to="/docs" className="btn btn-soft btn-lg">
                {l.business.cta}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
