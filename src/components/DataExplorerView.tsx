import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { formatCurrency, type CreditRecord } from '../utils/creditData';

interface DataExplorerViewProps {
  records: CreditRecord[];
}

type SortKey = 'id' | 'LIMIT_BAL' | 'AGE' | 'PAY_0' | 'BILL_AMT1' | 'PAY_AMT1' | 'DEFAULT_NEXT_MONTH';

export function DataExplorerView({ records }: DataExplorerViewProps) {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('id');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);

  const searched = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return records;
    return records.filter((r) => {
      return (
        String(r.id).includes(q) ||
        r.GENDER.toLowerCase().includes(q) ||
        r.EDUCATION.toLowerCase().includes(q) ||
        r.MARRIAGE.toLowerCase().includes(q) ||
        r.AGE_GROUP.toLowerCase().includes(q) ||
        r.CREDIT_LIMIT_GROUP.toLowerCase().includes(q) ||
        r.DEFAULT_LABEL.toLowerCase().includes(q) ||
        String(r.LIMIT_BAL).includes(q)
      );
    });
  }, [records, search]);

  const sorted = useMemo(() => {
    const copy = [...searched];
    copy.sort((a, b) => {
      const diff = a[sortKey] - b[sortKey];
      return sortDir === 'asc' ? diff : -diff;
    });
    return copy;
  }, [searched, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const pageRows = sorted.slice(start, start + pageSize);

  const toggleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir(key === 'id' ? 'asc' : 'desc');
    }
    setPage(1);
  };

  return (
    <div className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold tracking-tight text-ink">Data Explorer</h1>
          <p className="mt-0.5 text-xs text-ink-muted tabular-nums">
            Inspecting {sorted.length.toLocaleString('en-US')} filtered accounts · Negative BILL_AMT1 values reflect credits or overpayments
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-ink-subtle" />
            <input
              type="search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search category, limit, row..."
              aria-label="Search accounts"
              className="h-9 w-56 rounded-md border border-line bg-surface pl-8 pr-3 text-xs text-ink focus:border-forest-900 focus:outline-none"
            />
          </div>
          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="h-9 cursor-pointer rounded-md border border-line bg-surface px-2.5 text-xs font-medium text-ink focus:border-forest-900 focus:outline-none"
          >
            <option value={20}>20 / page</option>
            <option value={50}>50 / page</option>
            <option value={100}>100 / page</option>
          </select>
        </div>
      </header>

      <section className="overflow-hidden rounded-lg border border-line bg-surface">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-canvas text-[11px] font-semibold tracking-wide text-ink-subtle uppercase">
                <SortableTh label="Row" sortKey="id" activeKey={sortKey} dir={sortDir} onClick={toggleSort} align="right" />
                <SortableTh label="LIMIT_BAL" sortKey="LIMIT_BAL" activeKey={sortKey} dir={sortDir} onClick={toggleSort} align="right" />
                <th className="px-3 py-2.5">Limit Bucket</th>
                <th className="px-3 py-2.5">Gender</th>
                <th className="px-3 py-2.5">Education</th>
                <th className="px-3 py-2.5">Marriage</th>
                <SortableTh label="Age" sortKey="AGE" activeKey={sortKey} dir={sortDir} onClick={toggleSort} align="right" />
                <SortableTh label="PAY_0" sortKey="PAY_0" activeKey={sortKey} dir={sortDir} onClick={toggleSort} align="right" />
                <SortableTh label="BILL_AMT1" sortKey="BILL_AMT1" activeKey={sortKey} dir={sortDir} onClick={toggleSort} align="right" />
                <SortableTh label="PAY_AMT1" sortKey="PAY_AMT1" activeKey={sortKey} dir={sortDir} onClick={toggleSort} align="right" />
                <SortableTh label="Outcome" sortKey="DEFAULT_NEXT_MONTH" activeKey={sortKey} dir={sortDir} onClick={toggleSort} align="left" />
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {pageRows.length === 0 ? (
                <tr>
                  <td colSpan={11} className="px-4 py-12 text-center text-xs text-ink-muted">
                    No matching rows for the current filters and search term.
                  </td>
                </tr>
              ) : (
                pageRows.map((r) => (
                  <tr key={r.id} className="h-10 transition-colors hover:bg-forest-50/50">
                    <td className="px-3 py-2 text-right font-mono text-[11px] text-ink-subtle tabular-nums">
                      {r.id}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-[11px] font-medium text-ink tabular-nums">
                      {formatCurrency(r.LIMIT_BAL)}
                    </td>
                    <td className="px-3 py-2 font-mono text-[11px] text-ink-muted whitespace-nowrap">
                      {r.CREDIT_LIMIT_GROUP}
                    </td>
                    <td className="px-3 py-2 text-ink">{r.GENDER}</td>
                    <td className="px-3 py-2 text-ink-muted whitespace-nowrap">{r.EDUCATION}</td>
                    <td className="px-3 py-2 text-ink-muted whitespace-nowrap">{r.MARRIAGE}</td>
                    <td className="px-3 py-2 text-right font-mono text-[11px] text-ink tabular-nums">
                      {r.AGE}
                    </td>
                    <td
                      className={`px-3 py-2 text-right font-mono text-[11px] font-medium tabular-nums ${
                        r.PAY_0 >= 2 ? 'text-risk-700' : r.PAY_0 === 1 ? 'text-risk-600' : 'text-ink-muted'
                      }`}
                    >
                      {r.PAY_0}
                    </td>
                    <td
                      className={`px-3 py-2 text-right font-mono text-[11px] tabular-nums ${
                        r.BILL_AMT1 < 0 ? 'font-semibold text-risk-700' : 'text-ink'
                      }`}
                    >
                      {formatCurrency(r.BILL_AMT1)}
                    </td>
                    <td className="px-3 py-2 text-right font-mono text-[11px] text-ink tabular-nums">
                      {formatCurrency(r.PAY_AMT1)}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span
                        className={`text-[11px] font-semibold ${
                          r.DEFAULT_NEXT_MONTH === 1 ? 'text-risk-700' : 'text-forest-900'
                        }`}
                      >
                        {r.DEFAULT_LABEL}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line bg-canvas/50 px-4 py-2.5 text-xs text-ink-muted">
          <span className="tabular-nums">
            {sorted.length === 0
              ? '0 results'
              : `Rows ${(start + 1).toLocaleString('en-US')}–${Math.min(start + pageSize, sorted.length).toLocaleString('en-US')} of ${sorted.length.toLocaleString('en-US')}`}
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-line bg-surface text-ink hover:border-forest-900 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 font-mono text-[11px] tabular-nums">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded border border-line bg-surface text-ink hover:border-forest-900 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

function SortableTh({
  label,
  sortKey,
  activeKey,
  dir,
  onClick,
  align,
}: {
  label: string;
  sortKey: SortKey;
  activeKey: SortKey;
  dir: 'asc' | 'desc';
  onClick: (k: SortKey) => void;
  align: 'left' | 'right';
}) {
  const isActive = activeKey === sortKey;
  return (
    <th className={`px-3 py-2.5 ${align === 'right' ? 'text-right' : 'text-left'}`}>
      <button
        type="button"
        onClick={() => onClick(sortKey)}
        className={`inline-flex cursor-pointer items-center gap-1 uppercase hover:text-ink whitespace-nowrap ${
          isActive ? 'text-forest-900' : ''
        }`}
      >
        <span>{label}</span>
        {isActive && (dir === 'asc' ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
      </button>
    </th>
  );
}
