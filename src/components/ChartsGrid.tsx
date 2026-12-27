import { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AGE_GROUP_ORDER,
  CREDIT_LIMIT_ORDER,
  EDUCATION_ORDER,
  GENDER_ORDER,
  MARRIAGE_ORDER,
  PAY_COLUMNS,
  PAY_COLUMN_LABELS,
  computeDefaultDistribution,
  computeGroupBreakdown,
  computeRepaymentBreakdown,
  formatCurrency,
  type CreditRecord,
  type GroupBreakdown,
  type PayColumn,
} from '../utils/creditData';

interface ChartsGridProps {
  records: CreditRecord[];
  overallDefaultRate: number;
  payColumn: PayColumn;
  onPayColumnChange: (col: PayColumn) => void;
  onQuickFilter: (dimension: 'gender' | 'education' | 'marriage' | 'ageGroup' | 'creditLimitGroup' | 'defaultLabel', value: string) => void;
}

const COLOR_NO_DEFAULT = '#14532d';
const COLOR_DEFAULT = '#9a3412';
const COLOR_PRIMARY_BAR = '#166534';
const COLOR_MUTED_BAR = '#4d7c5f';
const COLOR_CAUTION_BAR = '#b45309';

function fmtRateLabel(v: unknown, digits = 1): string {
  const n = typeof v === 'number' ? v : Number(v);
  if (!Number.isFinite(n)) return '';
  return digits === 0 ? `${Math.round(n)}%` : `${n.toFixed(digits)}%`;
}

const DATA_LABEL_STYLE = {
  fontSize: 11,
  fill: '#111c16',
  fontFamily: 'IBM Plex Mono',
  stroke: '#ffffff',
  strokeWidth: 3.5,
  paintOrder: 'stroke',
} as const;

export function ChartsGrid({
  records,
  overallDefaultRate,
  payColumn,
  onPayColumnChange,
  onQuickFilter,
}: ChartsGridProps) {
  const [groupSevere, setGroupSevere] = useState(true);
  const [demoDimension, setDemoDimension] = useState<'GENDER' | 'MARRIAGE'>('GENDER');

  const distribution = computeDefaultDistribution(records);
  const repayment = computeRepaymentBreakdown(records, payColumn, groupSevere);
  const ageGroups = computeGroupBreakdown(records, (r) => r.AGE_GROUP, {
    order: AGE_GROUP_ORDER,
    smallSampleThreshold: 50,
  });
  const limitGroups = computeGroupBreakdown(records, (r) => r.CREDIT_LIMIT_GROUP, {
    order: CREDIT_LIMIT_ORDER,
    smallSampleThreshold: 50,
  });
  const educationGroups = computeGroupBreakdown(records, (r) => r.EDUCATION, {
    order: EDUCATION_ORDER,
    sortByRateDesc: false,
    smallSampleThreshold: 50,
  }).sort((a, b) => b.defaultRate - a.defaultRate);
  const demoGroups = computeGroupBreakdown(
    records,
    (r) => (demoDimension === 'GENDER' ? r.GENDER : r.MARRIAGE),
    {
      order: demoDimension === 'GENDER' ? GENDER_ORDER : MARRIAGE_ORDER,
      smallSampleThreshold: 50,
    }
  );

  const totalCount = records.length;

  return (
    <section aria-label="Risk analysis charts" className="grid grid-cols-1 gap-4 lg:grid-cols-12">
      {/* 1. Default Distribution (Donut) */}
      <article className="flex flex-col rounded-lg border border-line bg-surface p-5 lg:col-span-5">
        <div className="mb-4 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-ink">Default Distribution</h2>
            <p className="mt-0.5 text-xs text-ink-subtle">
              DEFAULT_LABEL · click a slice to filter
            </p>
          </div>
          <span className="font-mono text-[11px] font-medium text-ink-subtle">Donut</span>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-4 sm:flex-row">
          <div className="relative h-[220px] w-[220px] shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={distribution}
                  dataKey="total"
                  nameKey="label"
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={92}
                  paddingAngle={2}
                  stroke="#ffffff"
                  strokeWidth={2}
                  onClick={(_data, index) => {
                    const row = distribution[index];
                    if (row) onQuickFilter('defaultLabel', row.key);
                  }}
                  className="cursor-pointer outline-none"
                >
                  {distribution.map((entry) => (
                    <Cell
                      key={entry.key}
                      fill={entry.key === 'Default' ? COLOR_DEFAULT : COLOR_NO_DEFAULT}
                    />
                  ))}
                </Pie>
                <Tooltip content={<DistributionTooltip />} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-mono text-xl font-semibold text-ink tabular-nums">
                {totalCount.toLocaleString('en-US')}
              </span>
              <span className="text-[11px] font-medium text-ink-subtle">accounts</span>
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 sm:max-w-[190px]">
            {distribution.map((entry) => {
              const isDefault = entry.key === 'Default';
              return (
                <button
                  key={entry.key}
                  type="button"
                  onClick={() => onQuickFilter('defaultLabel', entry.key)}
                  className="flex cursor-pointer items-center justify-between rounded-md border border-line px-3 py-2.5 text-left transition-colors hover:border-line-strong hover:bg-canvas"
                >
                  <div className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-sm shrink-0"
                      style={{ backgroundColor: isDefault ? COLOR_DEFAULT : COLOR_NO_DEFAULT }}
                    />
                    <div>
                      <p className="text-xs font-semibold text-ink">{entry.label}</p>
                      <p className="font-mono text-[11px] text-ink-subtle tabular-nums">
                        {entry.total.toLocaleString('en-US')} rows
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-sm font-semibold tabular-nums ${
                      isDefault ? 'text-risk-700' : 'text-forest-900'
                    }`}
                  >
                    {entry.shareOfTotal.toFixed(1)}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </article>

      {/* 2. Default Rate by Repayment Status */}
      <article className="flex flex-col rounded-lg border border-line bg-surface p-5 lg:col-span-7">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-ink">Default Rate by Repayment Status</h2>
            <p className="mt-0.5 text-xs text-ink-subtle">
              {PAY_COLUMN_LABELS[payColumn]} · PAY_1 is absent in source CSV
            </p>
          </div>
          <div className="flex items-center gap-2">
            <select
              aria-label="Select repayment status month column"
              value={payColumn}
              onChange={(e) => onPayColumnChange(e.target.value as PayColumn)}
              className="h-7 cursor-pointer rounded border border-line bg-canvas px-2 font-mono text-[11px] font-medium text-ink focus:border-forest-900 focus:outline-none"
            >
              {PAY_COLUMNS.map((col) => (
                <option key={col} value={col}>
                  {col}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setGroupSevere((v) => !v)}
              className={`h-7 cursor-pointer rounded border px-2 text-[11px] font-medium transition-colors whitespace-nowrap shrink-0 ${
                groupSevere
                  ? 'border-forest-900 bg-forest-900 text-white'
                  : 'border-line bg-surface text-ink-muted hover:border-line-strong'
              }`}
            >
              {groupSevere ? '3+ grouped' : 'Raw codes'}
            </button>
          </div>
        </div>

        <div className="h-[235px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={repayment} margin={{ top: 20, right: 12, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4ebe5" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#45584c' }}
                axisLine={{ stroke: '#dce4dd' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#45584c', fontFamily: 'IBM Plex Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine
                y={overallDefaultRate}
                stroke="#85968b"
                strokeDasharray="4 4"
                label={{
                  value: `Avg ${overallDefaultRate.toFixed(1)}%`,
                  position: 'insideBottomLeft',
                  offset: 4,
                  fill: '#45584c',
                  fontSize: 10,
                  fontFamily: 'IBM Plex Mono',
                }}
              />
              <Tooltip content={<BreakdownTooltip />} cursor={{ fill: '#f2f7f3' }} />
              <Bar dataKey="defaultRate" name="Default rate" radius={[3, 3, 0, 0]} maxBarSize={52}>
                {repayment.map((entry) => {
                  const codeNum = entry.key === '3+' ? 3 : Number(entry.key);
                  const fill =
                    codeNum >= 2
                      ? COLOR_DEFAULT
                      : codeNum === 1
                        ? COLOR_CAUTION_BAR
                        : COLOR_PRIMARY_BAR;
                  return <Cell key={entry.key} fill={fill} />;
                })}
                <LabelList
                  dataKey="defaultRate"
                  position="top"
                  formatter={(v) => fmtRateLabel(v, 0)}
                  style={{ ...DATA_LABEL_STYLE, fontSize: 10 }}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-ink-subtle">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-forest-800" />
            On time / paid (−2 to 0)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-risk-600" />
            1 mo delay
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-xs bg-risk-700" />
            2+ mo delay
          </span>
          {!groupSevere && (
            <span className="text-risk-700">Note: individual codes 4–8 have very small counts (n&lt;10).</span>
          )}
        </p>
      </article>

      {/* 3. Default Rate by Credit Limit Group */}
      <article className="flex flex-col rounded-lg border border-line bg-surface p-5 lg:col-span-6">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-ink">Default Rate by Credit Limit Group</h2>
            <p className="mt-0.5 text-xs text-ink-subtle">
              CREDIT_LIMIT_GROUP ordered lowest to highest · click bar to filter
            </p>
          </div>
          <span className="font-mono text-[11px] font-medium text-ink-subtle">Column</span>
        </div>

        <div className="h-[235px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={limitGroups} margin={{ top: 20, right: 12, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4ebe5" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#45584c' }}
                axisLine={{ stroke: '#dce4dd' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 40]}
                ticks={[0, 10, 20, 30, 40]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#45584c', fontFamily: 'IBM Plex Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine
                y={overallDefaultRate}
                stroke="#85968b"
                strokeDasharray="4 4"
              />
              <Tooltip content={<BreakdownTooltip />} cursor={{ fill: '#f2f7f3' }} />
              <Bar
                dataKey="defaultRate"
                name="Default rate"
                radius={[3, 3, 0, 0]}
                maxBarSize={56}
                onClick={(_data, index) => {
                  const row = limitGroups[index];
                  if (row) onQuickFilter('creditLimitGroup', row.key);
                }}
                className="cursor-pointer"
              >
                {limitGroups.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={entry.defaultRate > overallDefaultRate ? COLOR_PRIMARY_BAR : COLOR_MUTED_BAR}
                  />
                ))}
                <LabelList
                  dataKey="defaultRate"
                  position="top"
                  formatter={(v) => fmtRateLabel(v, 1)}
                  style={DATA_LABEL_STYLE}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-[11px] text-ink-subtle tabular-nums">
          Darker bars exceed the {overallDefaultRate.toFixed(1)}% baseline rate. Hover for exact counts and average LIMIT_BAL.
        </p>
      </article>

      {/* 4. Default Rate by Age Group */}
      <article className="flex flex-col rounded-lg border border-line bg-surface p-5 lg:col-span-6">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-ink">Default Rate by Age Group</h2>
            <p className="mt-0.5 text-xs text-ink-subtle">
              AGE_GROUP ordered chronologically · click bar to filter
            </p>
          </div>
          <span className="font-mono text-[11px] font-medium text-ink-subtle">Column</span>
        </div>

        <div className="h-[235px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={ageGroups} margin={{ top: 20, right: 12, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4ebe5" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: '#45584c' }}
                axisLine={{ stroke: '#dce4dd' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 40]}
                ticks={[0, 10, 20, 30, 40]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#45584c', fontFamily: 'IBM Plex Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine
                y={overallDefaultRate}
                stroke="#85968b"
                strokeDasharray="4 4"
              />
              <Tooltip content={<BreakdownTooltip />} cursor={{ fill: '#f2f7f3' }} />
              <Bar
                dataKey="defaultRate"
                name="Default rate"
                radius={[3, 3, 0, 0]}
                maxBarSize={56}
                onClick={(_data, index) => {
                  const row = ageGroups[index];
                  if (row) onQuickFilter('ageGroup', row.key);
                }}
                className="cursor-pointer"
              >
                {ageGroups.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={entry.isSmallSample ? '#7d9685' : COLOR_PRIMARY_BAR}
                  />
                ))}
                <LabelList
                  dataKey="defaultRate"
                  position="top"
                  formatter={(v) => fmtRateLabel(v, 1)}
                  style={DATA_LABEL_STYLE}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-[11px] text-ink-subtle tabular-nums">
          Muted bar indicates small sample size (n&lt;50); interpret percentage cautiously in presentations.
        </p>
      </article>

      {/* 5. Default Rate by Education */}
      <article className="flex flex-col rounded-lg border border-line bg-surface p-5 lg:col-span-6">
        <div className="mb-3 flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-ink">Default Rate by Education</h2>
            <p className="mt-0.5 text-xs text-ink-subtle">
              EDUCATION sorted by observed rate · click bar to filter
            </p>
          </div>
          <span className="font-mono text-[11px] font-medium text-ink-subtle">Horiz. Bar</span>
        </div>

        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={educationGroups}
              layout="vertical"
              margin={{ top: 6, right: 44, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e4ebe5" horizontal={false} />
              <XAxis
                type="number"
                domain={[0, 40]}
                ticks={[0, 10, 20, 30, 40]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#45584c', fontFamily: 'IBM Plex Mono' }}
                axisLine={{ stroke: '#dce4dd' }}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="label"
                width={108}
                tick={{ fontSize: 11, fill: '#111c16' }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine x={overallDefaultRate} stroke="#85968b" strokeDasharray="4 4" />
              <Tooltip content={<BreakdownTooltip />} cursor={{ fill: '#f2f7f3' }} />
              <Bar
                dataKey="defaultRate"
                name="Default rate"
                radius={[0, 3, 3, 0]}
                barSize={24}
                onClick={(_data, index) => {
                  const row = educationGroups[index];
                  if (row) onQuickFilter('education', row.key);
                }}
                className="cursor-pointer"
              >
                {educationGroups.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={entry.isSmallSample ? '#7d9685' : COLOR_NO_DEFAULT}
                  />
                ))}
                <LabelList
                  dataKey="defaultRate"
                  position="right"
                  formatter={(v) => fmtRateLabel(v, 1)}
                  style={DATA_LABEL_STYLE}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-[11px] text-ink-subtle tabular-nums">
          {educationGroups
            .map((e) => `${e.label}: n=${e.total.toLocaleString('en-US')}`)
            .join(' · ')}
        </p>
      </article>

      {/* 6. Default Rate by Gender (or Marital Status toggle) */}
      <article className="flex flex-col rounded-lg border border-line bg-surface p-5 lg:col-span-6">
        <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-ink">
              Default Rate by {demoDimension === 'GENDER' ? 'Gender' : 'Marital Status'}
            </h2>
            <p className="mt-0.5 text-xs text-ink-subtle">
              Y-axis starts at 0% to avoid exaggerating small differences
            </p>
          </div>
          <div className="inline-flex rounded border border-line bg-canvas p-0.5">
            {(['GENDER', 'MARRIAGE'] as const).map((dim) => (
              <button
                key={dim}
                type="button"
                onClick={() => setDemoDimension(dim)}
                className={`cursor-pointer rounded-sm px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap shrink-0 ${
                  demoDimension === dim
                    ? 'bg-forest-900 text-white'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                {dim === 'GENDER' ? 'Gender' : 'Marriage'}
              </button>
            ))}
          </div>
        </div>

        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={demoGroups} margin={{ top: 20, right: 16, left: -12, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4ebe5" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 12, fill: '#111c16' }}
                axisLine={{ stroke: '#dce4dd' }}
                tickLine={false}
              />
              <YAxis
                domain={[0, 40]}
                ticks={[0, 10, 20, 30, 40]}
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#45584c', fontFamily: 'IBM Plex Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <ReferenceLine
                y={overallDefaultRate}
                stroke="#85968b"
                strokeDasharray="4 4"
              />
              <Tooltip content={<BreakdownTooltip />} cursor={{ fill: '#f2f7f3' }} />
              <Bar
                dataKey="defaultRate"
                name="Default rate"
                radius={[3, 3, 0, 0]}
                maxBarSize={76}
                onClick={(_data, index) => {
                  const row = demoGroups[index];
                  if (row) onQuickFilter(demoDimension === 'GENDER' ? 'gender' : 'marriage', row.key);
                }}
                className="cursor-pointer"
              >
                {demoGroups.map((entry) => (
                  <Cell
                    key={entry.key}
                    fill={entry.isSmallSample ? '#7d9685' : COLOR_PRIMARY_BAR}
                  />
                ))}
                <LabelList
                  dataKey="defaultRate"
                  position="top"
                  formatter={(v) => fmtRateLabel(v, 2)}
                  style={DATA_LABEL_STYLE}
                />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
        <p className="mt-2 text-[11px] text-ink-subtle tabular-nums">
          {demoGroups
            .map((g) => `${g.label}: n=${g.total.toLocaleString('en-US')} (${g.defaults.toLocaleString('en-US')} default)`)
            .join(' · ')}
        </p>
      </article>
    </section>
  );
}

interface CustomTooltipPayload {
  payload?: GroupBreakdown;
}

function BreakdownTooltip({ active, payload }: { active?: boolean; payload?: CustomTooltipPayload[] }) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-md border border-line-strong bg-surface px-3 py-2 text-xs shadow-sm">
      <p className="font-bold text-ink">{row.label}</p>
      <div className="mt-1.5 space-y-0.5 font-mono text-[11px] tabular-nums">
        <p className="flex justify-between gap-4">
          <span className="font-sans text-ink-subtle">Default rate</span>
          <span className="font-semibold text-risk-700">{row.defaultRate.toFixed(2)}%</span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="font-sans text-ink-subtle">Defaults / Total</span>
          <span className="text-ink">
            {row.defaults.toLocaleString('en-US')} / {row.total.toLocaleString('en-US')}
          </span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="font-sans text-ink-subtle">Share of slice</span>
          <span className="text-ink">{row.shareOfTotal.toFixed(1)}%</span>
        </p>
        <p className="flex justify-between gap-4">
          <span className="font-sans text-ink-subtle">Avg LIMIT_BAL</span>
          <span className="text-ink">{formatCurrency(row.avgLimit)}</span>
        </p>
      </div>
      {row.isSmallSample && (
        <p className="mt-1.5 text-[10px] font-medium text-risk-700">
          Small sample size — interpret percentage cautiously.
        </p>
      )}
    </div>
  );
}

function DistributionTooltip({ active, payload }: { active?: boolean; payload?: CustomTooltipPayload[] }) {
  if (!active || !payload || payload.length === 0 || !payload[0].payload) return null;
  const row = payload[0].payload;
  return (
    <div className="rounded-md border border-line-strong bg-surface px-3 py-2 text-xs shadow-sm">
      <p className="font-bold text-ink">{row.label}</p>
      <div className="mt-1 space-y-0.5 font-mono text-[11px] tabular-nums">
        <p className="text-ink">{row.total.toLocaleString('en-US')} accounts</p>
        <p className="text-ink-muted">{row.shareOfTotal.toFixed(2)}% of current slice</p>
        <p className="text-ink-muted">Avg LIMIT_BAL: {formatCurrency(row.avgLimit)}</p>
      </div>
    </div>
  );
}
