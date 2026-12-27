import { RotateCcw, SlidersHorizontal } from 'lucide-react';
import {
  AGE_GROUP_ORDER,
  CREDIT_LIMIT_ORDER,
  EDUCATION_ORDER,
  GENDER_ORDER,
  MARRIAGE_ORDER,
  PAY_COLUMN_LABELS,
  type DashboardFilters,
  type PayColumn,
  countActiveFilters,
} from '../utils/creditData';

interface FilterBarProps {
  filters: DashboardFilters;
  payColumn: PayColumn;
  totalMatching: number;
  totalDataset: number;
  onChange: (patch: Partial<DashboardFilters>) => void;
  onReset: () => void;
}

const PAY_FILTER_OPTIONS = [
  { value: 'All', label: 'All statuses' },
  { value: '-2', label: '-2 No consumption' },
  { value: '-1', label: '-1 Paid in full' },
  { value: '0', label: '0 On time / revolving' },
  { value: '1', label: '1 mo delay' },
  { value: '2', label: '2 mo delay' },
  { value: '2+', label: '2+ mo delay' },
];

export function FilterBar({
  filters,
  payColumn,
  totalMatching,
  totalDataset,
  onChange,
  onReset,
}: FilterBarProps) {
  const activeCount = countActiveFilters(filters);

  return (
    <section
      aria-label="Interactive dashboard filters"
      className="rounded-lg border border-line bg-surface px-4 py-3.5"
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-ink-muted uppercase">
          <SlidersHorizontal className="h-3.5 w-3.5 text-forest-900" />
          <span>Filters</span>
          <span className="font-normal text-ink-subtle normal-case tabular-nums">
            · Showing {totalMatching.toLocaleString('en-US')} of {totalDataset.toLocaleString('en-US')} accounts
          </span>
        </div>

        <button
          type="button"
          onClick={onReset}
          disabled={activeCount === 0}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-line px-2.5 py-1 text-xs font-medium text-ink-muted transition-colors hover:border-forest-900 hover:bg-forest-50 hover:text-forest-900 disabled:cursor-not-allowed disabled:opacity-45 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>{activeCount > 0 ? `Reset (${activeCount})` : 'Reset filters'}</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-7">
        <SelectControl
          id="filter-gender"
          label="Gender"
          value={filters.gender}
          onChange={(v) => onChange({ gender: v })}
          options={['All', ...GENDER_ORDER]}
        />
        <SelectControl
          id="filter-education"
          label="Education"
          value={filters.education}
          onChange={(v) => onChange({ education: v })}
          options={['All', ...EDUCATION_ORDER]}
        />
        <SelectControl
          id="filter-marriage"
          label="Marital status"
          value={filters.marriage}
          onChange={(v) => onChange({ marriage: v })}
          options={['All', ...MARRIAGE_ORDER]}
        />
        <SelectControl
          id="filter-age-group"
          label="Age group"
          value={filters.ageGroup}
          onChange={(v) => onChange({ ageGroup: v })}
          options={['All', ...AGE_GROUP_ORDER]}
        />
        <SelectControl
          id="filter-limit-group"
          label="Credit limit"
          value={filters.creditLimitGroup}
          onChange={(v) => onChange({ creditLimitGroup: v })}
          options={['All', ...CREDIT_LIMIT_ORDER]}
        />
        <div className="flex flex-col gap-1">
          <label htmlFor="filter-pay-status" className="text-[11px] font-medium text-ink-subtle">
            {PAY_COLUMN_LABELS[payColumn].split(' ')[0]} status
          </label>
          <select
            id="filter-pay-status"
            value={filters.payStatus}
            onChange={(e) => onChange({ payStatus: e.target.value })}
            className="h-9 w-full cursor-pointer rounded-md border border-line bg-canvas/50 px-2.5 text-xs font-medium text-ink transition-colors focus:border-forest-900 focus:bg-surface focus:outline-none"
          >
            {PAY_FILTER_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <SelectControl
          id="filter-default-label"
          label="Outcome"
          value={filters.defaultLabel}
          onChange={(v) => onChange({ defaultLabel: v })}
          options={['All', 'Default', 'No default']}
        />
      </div>
    </section>
  );
}

interface SelectControlProps {
  id: string;
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
}

function SelectControl({ id, label, value, options, onChange }: SelectControlProps) {
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="text-[11px] font-medium text-ink-subtle">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-9 w-full cursor-pointer rounded-md border border-line bg-canvas/50 px-2.5 text-xs font-medium text-ink transition-colors focus:border-forest-900 focus:bg-surface focus:outline-none"
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt === 'All' ? `All` : opt}
          </option>
        ))}
      </select>
    </div>
  );
}
