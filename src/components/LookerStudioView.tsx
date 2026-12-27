import { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import {
  CALCULATED_FIELDS,
  CHART_BLUEPRINTS,
  EXCLUDED_COLUMNS_GUIDE,
  GOOGLE_SHEETS_STEPS,
  RECREATION_STEPS,
  THEME_TOKENS_GUIDE,
} from '../data/lookerStudioSpec';

export function LookerStudioView() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      // Fallback textarea copy if clipboard API is unavailable inside iframe
      const el = document.createElement('textarea');
      el.value = text;
      el.style.position = 'fixed';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopiedKey(key);
      setTimeout(() => {
        setCopiedKey((prev) => (prev === key ? null : prev));
      }, 1800);
    }
  };

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-bold tracking-tight text-ink">
          Google Data Studio (Looker Studio) Blueprint
        </h1>
        <p className="text-xs text-ink-muted">
          Exact field mappings, calculated field formulas, Google Sheets connection steps, and chart build order for power_bi_dashboard_3000.csv and bi_dashboard_data.csv (identical 27-column schema).
        </p>
      </header>

      {/* Theme tokens reference */}
      <section className="rounded-lg border border-line bg-surface p-5">
        <h2 className="text-sm font-bold text-ink">1. Recommended Theme & Palette</h2>
        <p className="mt-1 text-xs text-ink-subtle">
          Apply these hex codes under Theme and layout in Looker Studio for a crisp, light university BI presentation with dark green and white accents.
        </p>
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
          {THEME_TOKENS_GUIDE.map((t) => (
            <button
              key={t.hex}
              type="button"
              onClick={() => handleCopy(t.hex, t.hex)}
              className="flex cursor-pointer items-center gap-3 rounded-md border border-line p-2.5 text-left transition-colors hover:border-forest-900 hover:bg-forest-50"
            >
              <span
                className="h-8 w-8 rounded border border-line-strong shrink-0"
                style={{ backgroundColor: t.hex }}
              />
              <div className="min-w-0">
                <p className="truncate text-xs font-semibold text-ink">{t.label}</p>
                <p className="font-mono text-[11px] text-ink-muted">
                  {copiedKey === t.hex ? 'Copied!' : t.hex}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Connection + Step-by-step build */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="rounded-lg border border-line bg-surface p-5">
          <h2 className="text-sm font-bold text-ink">
            2. Connect CSV via Google Sheets → Looker Studio
          </h2>
          <p className="mt-1 text-xs text-ink-subtle">
            Follow these steps to preserve Unicode symbols (≤, –) and correct numeric types.
          </p>
          <ol className="mt-4 space-y-3.5">
            {GOOGLE_SHEETS_STEPS.map((item) => (
              <li key={item.step} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-forest-900 font-mono text-[11px] font-semibold text-white">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-xs font-bold text-ink">{item.title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{item.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="rounded-lg border border-line bg-surface p-5">
          <h2 className="text-sm font-bold text-ink">
            3. Step-by-Step Dashboard Recreation
          </h2>
          <p className="mt-1 text-xs text-ink-subtle">
            Build sequence from blank report to interactive, cross-filtered demo.
          </p>
          <ol className="mt-4 space-y-3.5">
            {RECREATION_STEPS.map((item) => (
              <li key={item.step} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-forest-900 bg-forest-50 font-mono text-[11px] font-semibold text-forest-900">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-xs font-bold text-ink">{item.title}</h3>
                  <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">{item.detail}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Exact Chart Specifications Table */}
      <section className="rounded-lg border border-line bg-surface">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-sm font-bold text-ink">
            4. Exact Chart Specification (Dimension, Metric, Aggregation & Sort)
          </h2>
          <p className="mt-0.5 text-xs text-ink-subtle">
            Every KPI card and chart with exact Looker Studio setup values.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[920px] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-canvas text-[11px] font-semibold tracking-wide text-ink-subtle uppercase">
                <th className="px-4 py-2.5">Visual</th>
                <th className="px-4 py-2.5">Chart Type</th>
                <th className="px-4 py-2.5">Dimension</th>
                <th className="px-4 py-2.5">Metric & Aggregation</th>
                <th className="px-4 py-2.5">Sort</th>
                <th className="px-4 py-2.5">Calculated Fields & Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {CHART_BLUEPRINTS.map((c) => (
                <tr key={c.id} className="align-top transition-colors hover:bg-forest-50/40">
                  <td className="px-4 py-3 font-semibold text-ink whitespace-nowrap">
                    {c.title}
                    <div className="mt-0.5 text-[10px] font-normal text-ink-subtle">{c.section}</div>
                  </td>
                  <td className="px-4 py-3 text-ink-muted whitespace-nowrap">{c.chartType}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-ink">{c.dimension}</td>
                  <td className="px-4 py-3 text-ink-muted">
                    <div className="font-medium text-ink">{c.metric}</div>
                    <div className="mt-0.5 text-[11px] text-ink-subtle">{c.aggregation}</div>
                  </td>
                  <td className="px-4 py-3 text-[11px] text-ink-muted">{c.sortBy}</td>
                  <td className="px-4 py-3 text-[11px] leading-relaxed text-ink-muted">
                    {c.calculatedFields.length > 0 && (
                      <div className="mb-1 font-mono text-[10px] font-medium text-forest-900">
                        Uses: {c.calculatedFields.join(', ')}
                      </div>
                    )}
                    {c.filtersAndNotes}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Calculated Fields Reference with Copy */}
      <section className="rounded-lg border border-line bg-surface">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-sm font-bold text-ink">
            5. Calculated Fields (Copy-Ready Looker Studio Formulas)
          </h2>
          <p className="mt-0.5 text-xs text-ink-subtle">
            Add these via Resource → Manage added data sources → Edit → Add a field.
          </p>
        </div>
        <div className="divide-y divide-line">
          {CALCULATED_FIELDS.map((field) => {
            const isCopied = copiedKey === field.name;
            return (
              <div
                key={field.name}
                className="flex flex-col gap-3 px-5 py-4 lg:flex-row lg:items-start lg:justify-between"
              >
                <div className="lg:w-[32%]">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h3 className="text-xs font-bold text-ink">{field.name}</h3>
                    <span className="font-mono text-[10px] text-ink-subtle">· {field.dataType}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{field.purpose}</p>
                </div>
                <div className="relative flex-1 rounded-md border border-line bg-canvas px-3.5 py-2.5">
                  <pre className="overflow-x-auto pr-16 font-mono text-[11px] leading-relaxed text-forest-950 whitespace-pre">
                    {field.formula}
                  </pre>
                  <button
                    type="button"
                    onClick={() => handleCopy(field.name, field.formula)}
                    className="absolute top-2 right-2 inline-flex cursor-pointer items-center gap-1 rounded border border-line bg-surface px-2 py-1 text-[10px] font-semibold text-ink-muted transition-colors hover:border-forest-900 hover:text-forest-900"
                  >
                    {isCopied ? (
                      <>
                        <Check className="h-3 w-3 text-forest-700" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Excluded Columns summary */}
      <section className="rounded-lg border border-line bg-surface">
        <div className="border-b border-line px-5 py-4">
          <h2 className="text-sm font-bold text-ink">
            6. Columns Not to Use Directly (and Why)
          </h2>
          <p className="mt-0.5 text-xs text-ink-subtle">
            Avoid data leakage, collinearity, extreme skew, and misleading small-sample charts.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-xs">
            <thead>
              <tr className="border-b border-line bg-canvas text-[11px] font-semibold tracking-wide text-ink-subtle uppercase">
                <th className="px-4 py-2.5">Column(s)</th>
                <th className="px-4 py-2.5">Guidance</th>
                <th className="px-4 py-2.5">Why</th>
                <th className="px-4 py-2.5">Recommended Alternative</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {EXCLUDED_COLUMNS_GUIDE.map((item) => (
                <tr key={item.column} className="align-top hover:bg-forest-50/40">
                  <td className="px-4 py-3 font-mono text-[11px] font-semibold text-ink">
                    {item.column}
                  </td>
                  <td className="px-4 py-3 font-medium text-risk-700 whitespace-nowrap">
                    {item.status}
                  </td>
                  <td className="px-4 py-3 leading-relaxed text-ink-muted">{item.reason}</td>
                  <td className="px-4 py-3 leading-relaxed text-ink">{item.recommendedAlternative}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
