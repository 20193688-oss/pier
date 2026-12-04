/* One movement in detail: a transfer (who, how much, the note, its status timeline and the
   transaction on the explorer) or an order (its kind, amounts, status timeline, its chat with the
   merchant and the receipts sent in it, and a link to follow it while it is live). */
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import { fmt, useI18n } from '@/i18n';
import { Icon } from '@/components/ui/Icon';
import { Notice, Skeleton } from '@/components/ui/controls';
import { OrderChat } from '@/components/p2p/OrderChat';
import { app } from '@/lib/api/app';
import { trade } from '@/lib/api/endpoints';
import { dateTime, money, percent, shortAddress } from '@/lib/format';
import { decimalsFrom } from '@/lib/p2p/normalize';
import { isTerminal } from '@/lib/p2p/orders';
import { buyerNetUnits, toBaseUnits } from '@/lib/p2p/amounts';
import { explorerLink } from '@/lib/stellar/network';
import { useAppData } from '@/features/app/data';
import { Screen } from '@/features/app/shell';
import { Facts, VOID_STATUSES, useUsd } from '@/features/app/parts';
import type { AppTransfer } from '@/lib/app/types';
import type { P2pOrder } from '@/lib/p2p/types';

type Step = { key: string; done: boolean; bad?: boolean };

function Timeline({ steps, words }: { steps: Step[]; words: Record<string, string> }) {
  return (
    <ol className="flex flex-col gap-0">
      {steps.map((s, i) => (
        <li key={s.key} className="flex gap-3">
          <span className="flex flex-col items-center" aria-hidden="true">
            <span
              className={`grid size-6 place-items-center rounded-full ${s.bad ? 'bg-bad text-on-ink' : s.done ? 'bg-ok text-on-ink' : 'bg-well text-ink-3'}`}
            >
              {s.done && <Icon name={s.bad ? 'close' : 'check'} size={14} strokeWidth={2.6} />}
            </span>
            {i < steps.length - 1 && <span className="w-0.5 flex-1 bg-line" />}
          </span>
          <span className={`pb-4 ${s.done ? 'font-semibold' : 'text-ink-3'}`}>{words[s.key]}</span>
        </li>
      ))}
    </ol>
  );
}

export default function ActivityDetail() {
  const { t, lang } = useI18n();
  const a = t.app.activity;
  const { type, id = '' } = useParams();
  const { market, network, token } = useAppData();
  const fmtUsd = useUsd();
  /** How an order's money added up: a purchase's fiat paid, the market's fee and what reached
      the wallet (as the contract pays it); a sale's or QR payment's dollars out and the money paid,
      at the order's rate. */
  const orderBreakdown = (o: P2pOrder, decimals: number): [string, string][] => {
    const gross = toBaseUnits(o.tokenAmount, decimals) ?? '0';
    const paidFiat = money(lang, o.fiatAmount, o.currency);
    const price = Number(o.price);
    const rateRow: [string, string] = [
      a.rate,
      fmt(a.rateValue, {
        rate: Number.isFinite(price)
          ? price.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 4 })
          : o.price,
        currency: o.currency,
      }),
    ];
    // What arrives is said in the past once the order completed, as ahead while it runs, and not
    // at all when it was cancelled or expired (nothing arrived).
    const voided = VOID_STATUSES.has(o.status);
    const done = o.status === 'completed';
    if (o.kind === 'BUY') {
      const net = buyerNetUnits(gross, o.feeBps, o.integratorFeeBps);
      const fee = (BigInt(gross) - BigInt(net)).toString();
      const bps = (o.feeBps ?? 0) + (o.integratorFeeBps ?? 0);
      const rows: [string, string][] = [
        [a.youPaid, paidFiat],
        rateRow,
        [
          fmt(a.marketFee, { pct: percent(lang, bps / 10_000) }),
          fee === '0' ? fmtUsd('0') : `−${fmtUsd(fee)}`,
        ],
      ];
      if (!voided) rows.push([done ? a.youGot : a.youWillGet, fmtUsd(net)]);
      return rows;
    }
    const rows: [string, string][] = [[a.fromBalance, fmtUsd(gross)], rateRow];
    if (o.kind !== 'SELL') rows.push([a.youPaid, paidFiat]);
    else if (!voided) rows.push([done ? a.youGotFiat : a.youWillGetFiat, paidFiat]);
    return rows;
  };
  const [transfer, setTransfer] = useState<AppTransfer | null | undefined>(undefined);
  const [order, setOrder] = useState<P2pOrder | null | undefined>(undefined);

  useEffect(() => {
    let alive = true;
    if (type === 'transfer')
      app
        .getTransfer(id)
        .then((x) => alive && setTransfer(x))
        .catch(() => alive && setTransfer(null));
    else if (type === 'order' && market)
      trade
        .order(id, decimalsFrom(market))
        .then((x) => alive && setOrder(x))
        .catch(() => alive && setOrder(null));
    return () => {
      alive = false;
    };
  }, [type, id, market]);

  const loading = type === 'transfer' ? transfer === undefined : order === undefined;
  const missing = type === 'transfer' ? transfer === null : order === null;

  return (
    <Screen back="/app/activity" title={a.detail}>
      {loading && !missing && <Skeleton className="h-64" />}
      {missing && <Notice tone="warn">{a.notFound}</Notice>}
      {transfer && (
        <div className="flex flex-col gap-4 pb-4">
          <div className="text-center">
            <p className="text-ink-3">
              {transfer.direction === 'in'
                ? fmt(a.received, {
                    who: transfer.fromHandle
                      ? `@${transfer.fromHandle}`
                      : shortAddress(transfer.from) || a.outside,
                  })
                : fmt(a.sent, {
                    who: transfer.toHandle ? `@${transfer.toHandle}` : shortAddress(transfer.to),
                  })}
            </p>
            <p className="figure mt-1 text-[2.4rem]">
              {transfer.direction === 'in' ? '+' : '−'}
              {fmtUsd(transfer.amount)}
            </p>
          </div>
          <Facts
            rows={[
              [
                a.from,
                transfer.fromHandle ? `@${transfer.fromHandle}` : shortAddress(transfer.from),
              ],
              [a.to, transfer.toHandle ? `@${transfer.toHandle}` : shortAddress(transfer.to)],
              ...(transfer.note ? ([[a.note, transfer.note]] as [string, string][]) : []),
              // A send between wallets has no market fee, and the network's is Pier's.
              [a.fee, fmt(a.noFee, { brand: t.common.brand })],
              [a.date, dateTime(lang, transfer.createdAt)],
            ]}
          />
          <section aria-labelledby="tl-h">
            <h2 id="tl-h" className="mb-3 text-[1.1rem]">
              {a.timeline}
            </h2>
            <Timeline
              words={a.steps}
              steps={[
                { key: 'created', done: true },
                { key: 'submitted', done: transfer.status !== 'PENDING' },
                transfer.status === 'FAILED'
                  ? { key: 'failed', done: true, bad: true }
                  : { key: 'completed', done: transfer.status === 'COMPLETED' },
              ]}
            />
          </section>
          {explorerLink(network, 'tx', transfer.hash) && (
            <a
              className="btn btn-line"
              href={explorerLink(network, 'tx', transfer.hash)!}
              target="_blank"
              rel="noopener noreferrer"
            >
              {a.explorer}
              <Icon name="external" size={16} />
            </a>
          )}
        </div>
      )}
      {order && (
        <div className="flex flex-col gap-4 pb-4">
          <div className="text-center">
            <p className="text-ink-3">
              {(a.kinds as Record<string, string>)[order.kind] ?? order.kind}
            </p>
            <p className="figure mt-1 text-[2.2rem]">
              {money(lang, order.fiatAmount, order.currency)}
            </p>
            <p className="num text-ink-3">
              {/* What the balance moved by: a purchase pays the buyer net of its fees. */}
              {fmtUsd(
                order.kind === 'BUY'
                  ? buyerNetUnits(
                      toBaseUnits(order.tokenAmount, token?.decimals ?? 7) ?? '0',
                      order.feeBps,
                      order.integratorFeeBps,
                    )
                  : (toBaseUnits(order.tokenAmount, token?.decimals ?? 7) ?? '0'),
              )}
            </p>
          </div>
          <Facts
            rows={[
              ...orderBreakdown(order, token?.decimals ?? 7),
              [t.trade.summary.merchant, order.merchant?.displayName || '-'],
              [a.date, dateTime(lang, order.createdAt)],
              [
                t.trade.summary.method,
                (t.p2p.rails as Record<string, string>)[order.rail] ?? order.rail,
              ],
            ]}
          />
          <section aria-labelledby="tl-h">
            <h2 id="tl-h" className="mb-3 text-[1.1rem]">
              {a.timeline}
            </h2>
            <Timeline words={a.steps} steps={orderSteps(order)} />
          </section>
          <OrderChat scope="app" orderId={order.id} />
          {!isTerminal(order.status) && (
            <Link
              className="btn btn-ink btn-lg"
              to={order.kind === 'QR_PAY' ? `/app/qr/${order.id}` : `/app/order/${order.id}`}
            >
              {a.follow}
            </Link>
          )}
          {explorerLink(network, 'tx', order.txs?.release ?? order.txs?.open ?? null) && (
            <a
              className="btn btn-line"
              href={explorerLink(network, 'tx', order.txs?.release ?? order.txs?.open ?? null)!}
              target="_blank"
              rel="noopener noreferrer"
            >
              {a.explorer}
              <Icon name="external" size={16} />
            </a>
          )}
        </div>
      )}
    </Screen>
  );
}

function orderSteps(o: P2pOrder): Step[] {
  const reached = (statuses: string[]) => statuses.includes(o.status);
  const after = {
    opened: !reached(['pending']),
    accepted:
      reached(['awaiting_payment', 'paid', 'disputed', 'completed', 'resolved']) ||
      (o.kind === 'BUY' && !reached(['pending'])),
    paid: reached(['paid', 'disputed', 'completed', 'resolved']),
    released: reached(['completed']),
  };
  const steps: Step[] = [
    { key: 'opened', done: after.opened },
    ...(o.kind === 'BUY' ? [] : [{ key: 'accepted', done: after.accepted }]),
    { key: 'paid', done: after.paid },
  ];
  if (o.status === 'cancelled' || o.status === 'expired' || o.status === 'failed')
    // An order that never opened reads as cancelled: nothing moved.
    steps.push({ key: o.status === 'failed' ? 'cancelled' : o.status, done: true, bad: true });
  else if (o.status === 'disputed') steps.push({ key: 'disputed', done: true, bad: true });
  else if (o.status === 'resolved') steps.push({ key: 'resolved', done: true });
  else steps.push({ key: 'released', done: after.released });
  return steps;
}
