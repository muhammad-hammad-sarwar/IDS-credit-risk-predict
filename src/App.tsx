import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import {
  EMPTY_FILTERS,
  computeDataQualityReport,
  computeKpis,
  computeObservationalInsights,
  countActiveFilters,
  filterRecords,
  parseCreditCsv,
  serializeRecordsToCsv,
  type CreditRecord,
  type DashboardFilters,
  type PayColumn,
} from './utils/creditData';
import { FilterBar } from './components/FilterBar';
import { KpiStrip } from './components/KpiStrip';
import { ChartsGrid } from './components/ChartsGrid';
import { LookerStudioView } from './components/LookerStudioView';
import { ColumnAuditView } from './components/ColumnAuditView';
import { DataExplorerView } from './components/DataExplorerView';

type TabId = 'overview' | 'looker' | 'audit' | 'explorer';
type DatasetKey = 'sample3k' | 'full30k';

const DATASETS: Record<DatasetKey, { label: string; fileName: string; path: string; shortLabel: string }> = {
  sample3k: {
    label: 'power_bi_dashboard_3000.csv (3,000 rows)',
    shortLabel: '3k Sample',
    fileName: 'power_bi_dashboard_3000.csv',
    path: '/assets/aistudio/power_bi_dashboard_3000_5356c226.csv',
  },
  full30k: {
    label: 'bi_dashboard_data.csv (30,000 rows)',
    shortLabel: '30k Full',
    fileName: 'bi_dashboard_data.csv',
    path: '/assets/aistudio/bi_dashboard_data_1d535a29.csv',
  },
};

const TABS: Array<{ id: TabId; label: string }> = [
  { id: 'overview', label: 'Overview' },
  { id: 'looker', label: 'Looker Studio' },
  { id: 'audit', label: 'Column Audit' },
  { id: 'explorer', label: 'Data Explorer' },
];

export function App() {
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const [datasetKey, setDatasetKey] = useState<DatasetKey>('sample3k');
  const [records, setRecords] = useState<CreditRecord[]>([]);
  const [rawLines, setRawLines] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<DashboardFilters>(EMPTY_FILTERS);
  const [payColumn, setPayColumn] = useState<PayColumn>('PAY_0');

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(DATASETS[datasetKey].path);
        if (!res.ok) throw new Error(`Failed to load CSV (${res.status})`);
        const text = await res.text();
        if (cancelled) return;
        const parsed = parseCreditCsv(text);
        setRecords(parsed.records);
        setRawLines(parsed.rawLines);
        setFilters(EMPTY_FILTERS);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unable to load dataset CSV.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [datasetKey]);

  const filteredRecords = useMemo(
    () => filterRecords(records, filters, payColumn),
    [records, filters, payColumn]
  );

  const baselineKpis = useMemo(() => computeKpis(records), [records]);
  const filteredKpis = useMemo(() => computeKpis(filteredRecords), [filteredRecords]);
  const auditReport = useMemo(() => computeDataQualityReport(records, rawLines), [records, rawLines]);
  const insights = useMemo(
    () => computeObservationalInsights(filteredRecords, payColumn),
    [filteredRecords, payColumn]
  );

  const isFiltered = countActiveFilters(filters) > 0;

  const handleFilterChange = (patch: Partial<DashboardFilters>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleQuickFilter = (
    dimension: 'gender' | 'education' | 'marriage' | 'ageGroup' | 'creditLimitGroup' | 'defaultLabel',
    value: string
  ) => {
    setFilters((prev) => ({
      ...prev,
      [dimension]: prev[dimension] === value ? 'All' : value,
    }));
  };

  const handleExportCsv = () => {
    const csv = serializeRecordsToCsv(filteredRecords);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = isFiltered
      ? `filtered_${DATASETS[datasetKey].fileName}`
      : DATASETS[datasetKey].fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen bg-canvas text-ink">
      {/* Strictly 3-zone sticky top bar */}
      <header className="sticky top-0 z-30 border-b border-line bg-surface">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          {/* Zone 1: Brand wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <svg
              aria-hidden="true"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              className="shrink-0"
            >
              <rect width="24" height="24" rx="5" fill="#14532d" />
              <rect x="5" y="13" width="3.2" height="6" rx="0.8" fill="#ffffff" fillOpacity="0.55" />
              <rect x="10.4" y="9" width="3.2" height="10" rx="0.8" fill="#ffffff" fillOpacity="0.82" />
              <rect x="15.8" y="5" width="3.2" height="14" rx="0.8" fill="#ffffff" />
            </svg>
            <span className="text-sm font-bold tracking-tight text-ink whitespace-nowrap">
              CreditRisk BI
            </span>
          </div>

          {/* Zone 2: Single-line navigation tabs */}
          <nav
            aria-label="Dashboard sections"
            className="hidden items-center gap-1 md:flex"
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-forest-50 text-forest-900'
                      : 'text-ink-muted hover:bg-canvas hover:text-ink'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Dataset switcher + 1 primary action */}
          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Active CSV dataset"
              value={datasetKey}
              onChange={(e) => setDatasetKey(e.target.value as DatasetKey)}
              className="h-8 cursor-pointer rounded-md border border-line bg-canvas px-2 text-xs font-medium text-ink focus:border-forest-900 focus:outline-none whitespace-nowrap"
            >
              <option value="sample3k">{DATASETS.sample3k.shortLabel}</option>
              <option value="full30k">{DATASETS.full30k.shortLabel}</option>
            </select>
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={loading || filteredRecords.length === 0}
              className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-md bg-forest-900 px-3 text-xs font-semibold text-white transition-colors hover:bg-forest-950 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          </div>
        </div>

        {/* Compact mobile tab strip */}
        <nav
          aria-label="Mobile dashboard sections"
          className="flex items-center justify-between gap-1 overflow-x-auto border-t border-line px-3 py-1.5 md:hidden"
        >
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`cursor-pointer rounded-md px-2 py-1 text-[11px] font-semibold whitespace-nowrap shrink-0 ${
                  active ? 'bg-forest-900 text-white' : 'text-ink-muted hover:bg-canvas'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-[1440px] px-4 py-5 sm:px-6 sm:py-6">
        {error ? (
          <div className="rounded-lg border border-risk-700/30 bg-risk-50 p-6 text-center">
            <p className="text-sm font-semibold text-risk-700">Failed to load CSV data</p>
            <p className="mt-1 text-xs text-ink-muted">{error}</p>
          </div>
        ) : loading ? (
          <div className="space-y-4">
            <div className="h-14 animate-pulse rounded-lg border border-line bg-surface" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-lg border border-line bg-surface" />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="h-72 animate-pulse rounded-lg border border-line bg-surface" />
              <div className="h-72 animate-pulse rounded-lg border border-line bg-surface" />
            </div>
          </div>
        ) : activeTab === 'overview' ? (
          <div className="space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  Credit Card Default Prediction &amp; Risk Analysis
                </h1>
                <p className="mt-1 text-xs text-ink-muted tabular-nums">
                  {DATASETS[datasetKey].fileName} · {records.length.toLocaleString('en-US')} accounts · 27 columns · Observational associations only (no causal claims)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('looker')}
                className="cursor-pointer text-xs font-semibold text-forest-900 underline decoration-forest-900/30 underline-offset-4 hover:decoration-forest-900 whitespace-nowrap"
              >
                Open Looker Studio Blueprint →
              </button>
            </div>

            <FilterBar
              filters={filters}
              payColumn={payColumn}
              totalMatching={filteredRecords.length}
              totalDataset={records.length}
              onChange={handleFilterChange}
              onReset={() => setFilters(EMPTY_FILTERS)}
            />

            <KpiStrip
              kpis={filteredKpis}
              baselineKpis={baselineKpis}
              isFiltered={isFiltered}
            />

            {filteredRecords.length === 0 ? (
              <div className="rounded-lg border border-line bg-surface px-6 py-14 text-center">
                <p className="text-sm font-bold text-ink">No accounts match your current filters</p>
                <p className="mt-1 text-xs text-ink-muted">
                  Try widening one or more filter selections to restore charts and KPI calculations.
                </p>
                <button
                  type="button"
                  onClick={() => setFilters(EMPTY_FILTERS)}
                  className="mt-4 cursor-pointer rounded-md bg-forest-900 px-4 py-2 text-xs font-semibold text-white hover:bg-forest-950"
                >
                  Reset all filters
                </button>
              </div>
            ) : (
              <>
                <ChartsGrid
                  records={filteredRecords}
                  overallDefaultRate={filteredKpis.defaultRate}
                  payColumn={payColumn}
                  onPayColumnChange={setPayColumn}
                  onQuickFilter={handleQuickFilter}
                />

                {insights.length > 0 && (
                  <section
                    aria-label="Key observational findings"
                    className="rounded-lg border border-line bg-surface p-5"
                  >
                    <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="text-sm font-bold text-ink">
                        Key Observational Findings (Current Slice)
                      </h2>
                      <span className="text-[11px] text-ink-subtle">
                        Computed live from {filteredRecords.length.toLocaleString('en-US')} rows · non-causal summary
                      </span>
                    </div>
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                      {insights.map((ins) => (
                        <div key={ins.id} className="space-y-1">
                          <h3 className="text-xs font-bold text-forest-900">{ins.title}</h3>
                          <p className="text-xs leading-relaxed text-ink-muted">{ins.detail}</p>
                          {ins.caution && (
                            <p className="text-[11px] font-medium text-ink-subtle">{ins.caution}</p>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>
        ) : activeTab === 'looker' ? (
          <LookerStudioView />
        ) : activeTab === 'audit' ? (
          <ColumnAuditView audit={auditReport} datasetName={DATASETS[datasetKey].fileName} />
        ) : (
          <DataExplorerView records={filteredRecords} />
        )}
      </main>

      <footer className="mt-6 border-t border-line bg-surface/60">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-[11px] text-ink-subtle sm:px-6">
          <span>
            Introduction to Data Science BI Demonstration · Source: {DATASETS[datasetKey].fileName}
          </span>
          <span>
            All figures computed directly from uploaded CSV · Observed associations do not imply causation
          </span>
        </div>
      </footer>
    </div>
  );
}

export default App;
