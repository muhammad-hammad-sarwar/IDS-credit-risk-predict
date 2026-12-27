import { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import type { ColumnAuditItem, DataQualityReport } from '../utils/creditData';
import { EXCLUDED_COLUMNS_GUIDE } from '../data/lookerStudioSpec';

interface ColumnAuditViewProps {
  audit: DataQualityReport;
  datasetName: string;
}

const RECOMMENDATION_FILTERS: Array<'All' | ColumnAuditItem['recommendation']> = [
  'All',
  'Primary Chart',
  'Use with Care',
  'Aggregate First',
  'Target Only',
  'Exclude as Predictor',
];

export function ColumnAuditView({ audit, datasetName }: ColumnAuditViewProps) {
  const [query, setQuery] = useState('');
  const [recFilter, setRecFilter] = useState<'All' | ColumnAuditItem['recommendation']>('All');

  const filteredColumns = useMemo(() => {
    const q = query.trim().toLowerCase();
    return audit.columns.filter((col) => {
      if (recFilter !== 'All' && col.recommendation !== recFilter) return false;
      if (!q) return true;
      return (
        col.name.toLowerCase().includes(q) ||
        col.dataType.toLowerCase().includes(q) ||
        col.note.toLowerCase().includes(q)
      );
    });
  }, [audit.columns, query, recFilter]);

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight text-ink">
          Dataset Audit & Schema Inspection
        </h1>
        <p className="text-xs text-ink-muted tabular-nums">
          Live inspection of {datasetName} · {audit.rowCount.toLocaleString('en-US')} rows · {audit.columnCount} columns · Computed directly from loaded CSV
        </p>
      </header>

      {/* Integrity strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
        <AuditStat label="Rows" value={audit.rowCount.toLocaleString('en-US')} />
        <AuditStat label="Columns" value={String(audit.columnCount)} />
        <AuditStat label="Blank cells" value={audit.totalBlanks.toLocaleString('en-US')} />
        <AuditStat
          label="Exact duplicates"
          value={audit.duplicateRows.toLocaleString('en-US')}
          highlight={audit.duplicateRows > 0}
        />
        <AuditStat
          label="Label mismatches"
          value={audit.targetMismatches.toLocaleString('en-US')}
          highlight={audit.targetMismatches > 0}
        />
        <AuditStat
          label="Rows w/ neg. bill"
          value={audit.negativeBillRows.toLocaleString('en-US')}
          sub={`${audit.allZeroBillRows} all-zero bills`}
        />
      </section>

      {/* Schema anomalies / columns not to use */}
      <section className="rounded-lg border border-line bg-surface p-5">
        <h2 className="text-sm font-bold text-ink">
          Columns to Exclude or Handle Carefully
        </h2>
        <p className="mt-0.5 text-xs text-ink-subtle">
          Key data-science findings from inspecting the actual CSV values (missing PAY_1, negative BILL_AMT credits, skewed payment outliers, target leakage, and tiny categories).
        </p>
        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {EXCLUDED_COLUMNS_GUIDE.map((item) => (
            <div key={item.column} className="rounded-md border border-line bg-canvas/50 p-3.5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-ink">{item.column}</span>
                <span className="text-[11px] font-semibold text-risk-700">{item.status}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">{item.reason}</p>
              <p className="mt-1.5 text-[11px] font-medium text-forest-900">
                Use instead: {item.recommendedAlternative}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Full 27-column profile table */}
      <section className="rounded-lg border border-line bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <div>
            <h2 className="text-sm font-bold text-ink">Complete 27-Column Profile</h2>
            <p className="mt-0.5 text-xs text-ink-subtle tabular-nums">
              Showing {filteredColumns.length} of {audit.columns.length} columns · All-zero PAY_AMT1–6 rows: {audit.allZeroPayRows.toLocaleString('en-US')}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search column..."
                aria-label="Search schema columns"
                className="h-8 w-44 rounded-md border border-line bg-canvas/60 pl-8 pr-2.5 text-xs text-ink focus:border-forest-900 focus:bg-surface focus:outline-none"
              />
            </div>
            <select
              aria-label="Filter by recommendation"
              value={recFilter}
              onChange={(e) => setRecFilter(e.target.value as 'All' | ColumnAuditItem['recommendation'])}
              className="h-8 cursor-pointer rounded-md border border-line bg-canvas/60 px-2.5 text-xs font-medium text-ink focus:border-forest-900 focus:bg-surface focus:outline-none"
            >
              {RECOMMENDATION_FILTERS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt === 'All' ? 'All recommendations' : opt}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-canvas text-[11px] font-semibold tracking-wide text-ink-subtle uppercase">
                <th className="px-4 py-2.5">Column</th>
                <th className="px-4 py-2.5">Type / Role</th>
                <th className="px-4 py-2.5 text-right">Unique</th>
                <th className="px-4 py-2.5 text-right">Neg / Zero</th>
                <th className="px-4 py-2.5">Observed Distribution</th>
                <th className="px-4 py-2.5">Recommendation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {filteredColumns.map((col) => (
                <tr key={col.name} className="align-top transition-colors hover:bg-forest-50/40">
                  <td className="px-4 py-3 font-mono text-[11px] font-semibold text-ink whitespace-nowrap">
                    {col.name}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="font-medium text-ink">{col.dataType}</div>
                    <div className="text-[11px] text-ink-subtle">{col.role}</div>
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[11px] text-ink tabular-nums">
                    {col.uniqueCount.toLocaleString('en-US')}
                  </td>
                  <td className="px-4 py-3 text-right font-mono text-[11px] tabular-nums">
                    <span className={col.negatives > 0 ? 'font-semibold text-risk-700' : 'text-ink-subtle'}>
                      {col.negatives.toLocaleString('en-US')}
                    </span>
                    <span className="text-ink-subtle"> / {col.zeros.toLocaleString('en-US')}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-mono text-[11px] text-ink tabular-nums">{col.summary}</div>
                    <p className="mt-1 text-[11px] leading-relaxed text-ink-muted">{col.note}</p>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <RecommendationText rec={col.recommendation} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function AuditStat({
  label,
  value,
  sub,
  highlight = false,
}: {
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
}) {
  return (
    <div className="rounded-lg border border-line bg-surface px-4 py-3">
      <p className="text-[11px] font-medium text-ink-subtle">{label}</p>
      <p
        className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
          highlight ? 'text-risk-700' : 'text-ink'
        }`}
      >
        {value}
      </p>
      {sub && <p className="mt-0.5 text-[10px] text-ink-subtle tabular-nums">{sub}</p>}
    </div>
  );
}

function RecommendationText({ rec }: { rec: ColumnAuditItem['recommendation'] }) {
  const cls =
    rec === 'Primary Chart'
      ? 'text-forest-900 font-semibold'
      : rec === 'Exclude as Predictor' || rec === 'Target Only'
        ? 'text-risk-700 font-semibold'
        : 'text-ink-muted font-medium';
  return <span className={`text-[11px] ${cls}`}>{rec}</span>;
}
