/* The overview's first-steps card: one card, two tabs (to exchange, to collect), each a short
   ordered list whose steps tick themselves from the organization's data. It shows while steps
   are missing, and closes for good on this device (per organization and tier) when either tab
   is done or the person hides it. The rules are in src/lib/dashboard/first-steps.ts. */
import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { fmt, useI18n } from '@/i18n';
import { Icon } from '@/components/ui/Icon';
import { Notice } from '@/components/ui/controls';
import {
  closeFirstSteps,
  FIRST_STEPS_TABS,
  firstSteps,
  firstStepsFinished,
  nextStep,
  saveTab,
  savedTab,
  type FirstStepsFacts,
  type FirstStepsTab,
} from '@/lib/dashboard/first-steps';

export function FirstSteps({
  facts,
  org,
  tier,
  canWrite,
}: {
  facts: FirstStepsFacts;
  org: string;
  tier: string;
  canWrite: boolean;
}) {
  const { t } = useI18n();
  const w = t.p2p.overview.firstSteps;
  const [tab, setTab] = useState<FirstStepsTab>(savedTab);
  const [closed, setClosed] = useState(false);
  const steps = firstSteps(tab, facts);
  const done = firstStepsFinished(facts);
  const next = nextStep(steps);

  useEffect(() => {
    if (done) closeFirstSteps(org, tier, 'done');
  }, [done, org, tier]);

  if (closed || done) return null;
  // The wallet step reads differently for a business: the wallet its charges settle to.
  const textKey = (key: (typeof steps)[number]['key']) =>
    tab === 'collect' && key === 'wallet' ? 'collectWallet' : key;
  const counted = steps.filter((s) => !s.optional);
  const ready = counted.filter((s) => s.done).length;

  return (
    <section
      className="sheet mb-6 border-2 border-accent p-5"
      aria-labelledby="first-steps-h"
      data-testid="first-steps"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="pill pill-ref">{w.badge}</span>
        <span className="text-[0.875rem] text-ink-3">
          {fmt(w.progress, { done: ready, total: counted.length })}
        </span>
      </div>
      <div className="seg mt-3" role="group" aria-label={w.tabsLabel}>
        {FIRST_STEPS_TABS.map((k) => (
          <button
            key={k}
            type="button"
            aria-pressed={tab === k}
            onClick={() => {
              setTab(k);
              saveTab(k);
            }}
          >
            {w.tabs[k]}
          </button>
        ))}
      </div>
      <h2 id="first-steps-h" className="mt-4 text-[1.15rem]">
        {w.title[tab]}
      </h2>
      <div
        className="mt-3 h-1.5 rounded-full bg-well"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={counted.length}
        aria-valuenow={ready}
      >
        <div
          className="h-1.5 rounded-full bg-accent"
          style={{ width: `${counted.length ? (ready / counted.length) * 100 : 0}%` }}
        />
      </div>
      {!canWrite && <Notice className="mt-3">{w.ownersOnly}</Notice>}
      <ol className="mt-2 flex flex-col divide-y divide-line" role="list">
        {steps.map((s, i) => (
          <li key={s.key} className="flex items-start gap-3 py-3">
            <span
              className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[0.8125rem] font-semibold ${
                s.done ? 'bg-accent text-white' : 'border-2 border-line text-ink-3'
              }`}
              aria-hidden="true"
            >
              {s.done ? <Icon name="check" size={14} strokeWidth={2.6} /> : i + 1}
            </span>
            <span className="flex min-w-0 flex-col gap-1">
              <span className={`font-semibold ${s.done ? 'text-ink-3 line-through' : ''}`}>
                {w.steps[textKey(s.key)]}
                {s.done && <span className="sr-only"> ({w.doneStep})</span>}
              </span>
              {s === next && (
                <>
                  <span className="text-[0.875rem] text-ink-2">{w.hints[textKey(s.key)]}</span>
                  {canWrite && (
                    <Link to={s.to} className="btn btn-ink btn-sm mt-1 self-start">
                      {w.start}
                    </Link>
                  )}
                </>
              )}
            </span>
          </li>
        ))}
      </ol>
      <div className="flex justify-end border-t border-line pt-3">
        <button
          type="button"
          className="btn btn-quiet btn-sm"
          onClick={() => {
            closeFirstSteps(org, tier, 'hidden');
            setClosed(true);
          }}
        >
          {w.hide}
        </button>
      </div>
    </section>
  );
}
