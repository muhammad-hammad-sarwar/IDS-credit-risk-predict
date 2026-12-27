import { formatCurrency, formatPercent, type KpiSummary } from '../utils/creditData';

interface KpiStripProps {
  kpis: KpiSummary;
  baselineKpis: KpiSummary;
  isFiltered: boolean;
}

export function KpiStrip({ kpis, baselineKpis, isFiltered }: KpiStripProps) {
  const sharePct =
    baselineKpis.totalCustomers > 0
      ? (kpis.totalCustomers / baselineKpis.totalCustomers) * 100
      : 0;
  const rateDelta = kpis.defaultRate - baselineKpis.defaultRate;

  const deltaLabel =
    !isFiltered || kpis.totalCustomers === 0
      ? `Baseline across all ${baselineKpis.totalCustomers.toLocaleString('en-US')} rows`
      : `${rateDelta >= 0 ? '+' : ''}${rateDelta.toFixed(2)} pts vs. overall (${formatPercent(baselineKpis.defaultRate)})`;

  return (
    <section
      aria-label="Key performance indicators"
      className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
    >
      <article className="rounded-lg border border-line bg-surface px-5 py-4">
        <p className="text-xs font-semibold tracking-wide text-ink-subtle uppercase">
          Total Customers
        </p>
        <p
          data-testid="kpi-total-customers"
          className="mt-2 font-mono text-3xl font-semibold tracking-tight text-ink tabular-nums"
        >
          {kpis.totalCustomers.toLocaleString('en-US')}
        </p>
        <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
          {isFiltered
            ? `${sharePct.toFixed(1)}% of ${baselineKpis.totalCustomers.toLocaleString('en-US')} total`
            : `${kpis.nonDefaultCustomers.toLocaleString('en-US')} no default · ${kpis.defaultCustomers.toLocaleString('en-US')} default`}
        </p>
      </article>

      <article className="rounded-lg border border-line bg-surface px-5 py-4">
        <p className="text-xs font-semibold tracking-wide text-ink-subtle uppercase">
          Default Customers
        </p>
        <p
          data-testid="kpi-default-customers"
          className="mt-2 font-mono text-3xl font-semibold tracking-tight text-risk-700 tabular-nums"
        >
          {kpis.defaultCustomers.toLocaleString('en-US')}
        </p>
        <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
          DEFAULT_NEXT_MONTH = 1 · {kpis.nonDefaultCustomers.toLocaleString('en-US')} non-default
        </p>
      </article>

      <article className="rounded-lg border border-line bg-surface px-5 py-4">
        <p className="text-xs font-semibold tracking-wide text-ink-subtle uppercase">
          Default Rate
        </p>
        <p
          data-testid="kpi-default-rate"
          className="mt-2 font-mono text-3xl font-semibold tracking-tight text-forest-900 tabular-nums"
        >
          {formatPercent(kpis.defaultRate)}
        </p>
        <p className="mt-1.5 text-xs text-ink-muted tabular-nums">{deltaLabel}</p>
      </article>

      <article className="rounded-lg border border-line bg-surface px-5 py-4">
        <p className="text-xs font-semibold tracking-wide text-ink-subtle uppercase">
          Average Credit Limit
        </p>
        <p
          data-testid="kpi-avg-limit"
          className="mt-2 font-mono text-3xl font-semibold tracking-tight text-ink tabular-nums"
        >
          {formatCurrency(kpis.avgCreditLimit)}
        </p>
        <p className="mt-1.5 text-xs text-ink-muted tabular-nums">
          Median {formatCurrency(kpis.medianCreditLimit)} · LIMIT_BAL
        </p>
      </article>
    </section>
  );
}
