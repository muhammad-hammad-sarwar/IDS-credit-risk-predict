export interface CreditRecord {
  id: number;
  LIMIT_BAL: number;
  GENDER: string;
  EDUCATION: string;
  MARRIAGE: string;
  AGE: number;
  PAY_0: number;
  PAY_2: number;
  PAY_3: number;
  PAY_4: number;
  PAY_5: number;
  PAY_6: number;
  BILL_AMT1: number;
  BILL_AMT2: number;
  BILL_AMT3: number;
  BILL_AMT4: number;
  BILL_AMT5: number;
  BILL_AMT6: number;
  PAY_AMT1: number;
  PAY_AMT2: number;
  PAY_AMT3: number;
  PAY_AMT4: number;
  PAY_AMT5: number;
  PAY_AMT6: number;
  DEFAULT_NEXT_MONTH: 0 | 1;
  DEFAULT_LABEL: string;
  AGE_GROUP: string;
  CREDIT_LIMIT_GROUP: string;
}

export type PayColumn = 'PAY_0' | 'PAY_2' | 'PAY_3' | 'PAY_4' | 'PAY_5' | 'PAY_6';

export const PAY_COLUMNS: PayColumn[] = ['PAY_0', 'PAY_2', 'PAY_3', 'PAY_4', 'PAY_5', 'PAY_6'];

export const PAY_COLUMN_LABELS: Record<PayColumn, string> = {
  PAY_0: 'PAY_0 (Most recent month)',
  PAY_2: 'PAY_2 (2 months prior)',
  PAY_3: 'PAY_3 (3 months prior)',
  PAY_4: 'PAY_4 (4 months prior)',
  PAY_5: 'PAY_5 (5 months prior)',
  PAY_6: 'PAY_6 (6 months prior)',
};

export const AGE_GROUP_ORDER = ['21–29', '30–39', '40–49', '50–59', '60+'];
export const CREDIT_LIMIT_ORDER = ['≤50k', '50k–100k', '100k–200k', '200k–350k', '>350k'];
export const EDUCATION_ORDER = ['Graduate school', 'University', 'High school', 'Other/Unknown'];
export const GENDER_ORDER = ['Female', 'Male'];
export const MARRIAGE_ORDER = ['Single', 'Married', 'Other/Unknown'];

export const EXPECTED_HEADERS = [
  'LIMIT_BAL',
  'GENDER',
  'EDUCATION',
  'MARRIAGE',
  'AGE',
  'PAY_0',
  'PAY_2',
  'PAY_3',
  'PAY_4',
  'PAY_5',
  'PAY_6',
  'BILL_AMT1',
  'BILL_AMT2',
  'BILL_AMT3',
  'BILL_AMT4',
  'BILL_AMT5',
  'BILL_AMT6',
  'PAY_AMT1',
  'PAY_AMT2',
  'PAY_AMT3',
  'PAY_AMT4',
  'PAY_AMT5',
  'PAY_AMT6',
  'DEFAULT_NEXT_MONTH',
  'DEFAULT_LABEL',
  'AGE_GROUP',
  'CREDIT_LIMIT_GROUP',
] as const;

export interface DashboardFilters {
  gender: string;
  education: string;
  marriage: string;
  ageGroup: string;
  creditLimitGroup: string;
  payStatus: string;
  defaultLabel: string;
}

export const EMPTY_FILTERS: DashboardFilters = {
  gender: 'All',
  education: 'All',
  marriage: 'All',
  ageGroup: 'All',
  creditLimitGroup: 'All',
  payStatus: 'All',
  defaultLabel: 'All',
};

export interface KpiSummary {
  totalCustomers: number;
  defaultCustomers: number;
  nonDefaultCustomers: number;
  defaultRate: number; // percentage 0..100
  avgCreditLimit: number;
  medianCreditLimit: number;
  avgLimitDefault: number;
  avgLimitNonDefault: number;
}

export interface GroupBreakdown {
  key: string;
  label: string;
  total: number;
  defaults: number;
  nonDefaults: number;
  defaultRate: number; // percentage 0..100
  shareOfTotal: number; // percentage 0..100
  avgLimit: number;
  isSmallSample: boolean;
}

export interface ColumnAuditItem {
  name: string;
  dataType: 'Integer' | 'Numeric (Currency)' | 'Binary (0/1)' | 'Categorical' | 'Ordered Bucket';
  role: 'Target (Metric)' | 'Target Label' | 'Dimension' | 'Feature (Numeric)' | 'Feature (Ordinal)';
  blanks: number;
  uniqueCount: number;
  summary: string;
  negatives: number;
  zeros: number;
  recommendation: 'Primary Chart' | 'Use with Care' | 'Aggregate First' | 'Target Only' | 'Exclude as Predictor';
  note: string;
}

export interface DataQualityReport {
  rowCount: number;
  columnCount: number;
  totalBlanks: number;
  duplicateRows: number;
  targetMismatches: number;
  negativeBillRows: number;
  allZeroBillRows: number;
  allZeroPayRows: number;
  ageMin: number;
  ageMax: number;
  limitMin: number;
  limitMax: number;
  columns: ColumnAuditItem[];
}

export interface ObservationalInsight {
  id: string;
  title: string;
  detail: string;
  caution?: string;
}

/** Format integer or status code from PAY_* into clear non-jargon label */
export function formatPayStatus(code: number): string {
  if (code === -2) return 'No consumption (-2)';
  if (code === -1) return 'Paid in full (-1)';
  if (code === 0) return 'Revolving / on time (0)';
  if (code === 1) return '1 month delay (1)';
  return `${code} months delay (${code})`;
}

export function formatPayStatusShort(code: number): string {
  if (code === -2) return '-2 No use';
  if (code === -1) return '-1 Paid full';
  if (code === 0) return '0 On time';
  return `${code >= 1 ? `+${code}` : code} mo delay`;
}

/** RFC-4180 aware single-line CSV splitter */
export function splitCsvLine(line: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += ch;
    }
  }
  result.push(current);
  return result;
}

/** Parses uploaded credit card default CSV into strongly typed records */
export function parseCreditCsv(csvText: string): {
  records: CreditRecord[];
  headers: string[];
  rawLines: string[];
} {
  const cleaned = csvText.replace(/^\uFEFF/, '');
  const lines = cleaned.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length < 2) {
    return { records: [], headers: [], rawLines: [] };
  }

  const headers = splitCsvLine(lines[0]).map((h) => h.trim());
  const idx = new Map<string, number>();
  headers.forEach((h, i) => idx.set(h, i));

  const getStr = (row: string[], key: string): string => {
    const pos = idx.get(key);
    return pos === undefined ? '' : (row[pos] ?? '').trim();
  };

  const getNum = (row: string[], key: string): number => {
    const raw = getStr(row, key);
    if (raw === '') return 0;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : 0;
  };

  const records: CreditRecord[] = [];
  const rawLines: string[] = [];

  for (let i = 1; i < lines.length; i += 1) {
    const line = lines[i];
    const parts = splitCsvLine(line);
    if (parts.length < headers.length) continue;

    const defaultVal = getNum(parts, 'DEFAULT_NEXT_MONTH') === 1 ? 1 : 0;
    records.push({
      id: i,
      LIMIT_BAL: getNum(parts, 'LIMIT_BAL'),
      GENDER: getStr(parts, 'GENDER'),
      EDUCATION: getStr(parts, 'EDUCATION'),
      MARRIAGE: getStr(parts, 'MARRIAGE'),
      AGE: Math.round(getNum(parts, 'AGE')),
      PAY_0: Math.round(getNum(parts, 'PAY_0')),
      PAY_2: Math.round(getNum(parts, 'PAY_2')),
      PAY_3: Math.round(getNum(parts, 'PAY_3')),
      PAY_4: Math.round(getNum(parts, 'PAY_4')),
      PAY_5: Math.round(getNum(parts, 'PAY_5')),
      PAY_6: Math.round(getNum(parts, 'PAY_6')),
      BILL_AMT1: getNum(parts, 'BILL_AMT1'),
      BILL_AMT2: getNum(parts, 'BILL_AMT2'),
      BILL_AMT3: getNum(parts, 'BILL_AMT3'),
      BILL_AMT4: getNum(parts, 'BILL_AMT4'),
      BILL_AMT5: getNum(parts, 'BILL_AMT5'),
      BILL_AMT6: getNum(parts, 'BILL_AMT6'),
      PAY_AMT1: getNum(parts, 'PAY_AMT1'),
      PAY_AMT2: getNum(parts, 'PAY_AMT2'),
      PAY_AMT3: getNum(parts, 'PAY_AMT3'),
      PAY_AMT4: getNum(parts, 'PAY_AMT4'),
      PAY_AMT5: getNum(parts, 'PAY_AMT5'),
      PAY_AMT6: getNum(parts, 'PAY_AMT6'),
      DEFAULT_NEXT_MONTH: defaultVal,
      DEFAULT_LABEL: getStr(parts, 'DEFAULT_LABEL') || (defaultVal === 1 ? 'Default' : 'No default'),
      AGE_GROUP: getStr(parts, 'AGE_GROUP'),
      CREDIT_LIMIT_GROUP: getStr(parts, 'CREDIT_LIMIT_GROUP'),
    });
    rawLines.push(line.trim());
  }

  return { records, headers, rawLines };
}

export function medianOf(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

export function filterRecords(records: CreditRecord[], filters: DashboardFilters, payColumn: PayColumn = 'PAY_0'): CreditRecord[] {
  return records.filter((r) => {
    if (filters.gender !== 'All' && r.GENDER !== filters.gender) return false;
    if (filters.education !== 'All' && r.EDUCATION !== filters.education) return false;
    if (filters.marriage !== 'All' && r.MARRIAGE !== filters.marriage) return false;
    if (filters.ageGroup !== 'All' && r.AGE_GROUP !== filters.ageGroup) return false;
    if (filters.creditLimitGroup !== 'All' && r.CREDIT_LIMIT_GROUP !== filters.creditLimitGroup) return false;
    if (filters.defaultLabel !== 'All' && r.DEFAULT_LABEL !== filters.defaultLabel) return false;
    if (filters.payStatus !== 'All') {
      if (filters.payStatus === '2+') {
        if (r[payColumn] < 2) return false;
      } else if (String(r[payColumn]) !== filters.payStatus) {
        return false;
      }
    }
    return true;
  });
}

export function countActiveFilters(filters: DashboardFilters): number {
  return Object.values(filters).filter((v) => v !== 'All').length;
}

export function computeKpis(records: CreditRecord[]): KpiSummary {
  const totalCustomers = records.length;
  if (totalCustomers === 0) {
    return {
      totalCustomers: 0,
      defaultCustomers: 0,
      nonDefaultCustomers: 0,
      defaultRate: 0,
      avgCreditLimit: 0,
      medianCreditLimit: 0,
      avgLimitDefault: 0,
      avgLimitNonDefault: 0,
    };
  }

  let defaultCustomers = 0;
  let sumLimit = 0;
  let sumLimitDef = 0;
  let sumLimitNonDef = 0;
  const limits: number[] = new Array(totalCustomers);

  for (let i = 0; i < totalCustomers; i += 1) {
    const r = records[i];
    sumLimit += r.LIMIT_BAL;
    limits[i] = r.LIMIT_BAL;
    if (r.DEFAULT_NEXT_MONTH === 1) {
      defaultCustomers += 1;
      sumLimitDef += r.LIMIT_BAL;
    } else {
      sumLimitNonDef += r.LIMIT_BAL;
    }
  }

  const nonDefaultCustomers = totalCustomers - defaultCustomers;
  return {
    totalCustomers,
    defaultCustomers,
    nonDefaultCustomers,
    defaultRate: (defaultCustomers / totalCustomers) * 100,
    avgCreditLimit: sumLimit / totalCustomers,
    medianCreditLimit: medianOf(limits),
    avgLimitDefault: defaultCustomers > 0 ? sumLimitDef / defaultCustomers : 0,
    avgLimitNonDefault: nonDefaultCustomers > 0 ? sumLimitNonDef / nonDefaultCustomers : 0,
  };
}

export function computeGroupBreakdown(
  records: CreditRecord[],
  keyFn: (r: CreditRecord) => string,
  options?: {
    order?: string[];
    sortByRateDesc?: boolean;
    labelFn?: (key: string) => string;
    smallSampleThreshold?: number;
  }
): GroupBreakdown[] {
  const totalAll = records.length;
  const buckets = new Map<string, { total: number; defaults: number; sumLimit: number }>();

  for (let i = 0; i < totalAll; i += 1) {
    const r = records[i];
    const k = keyFn(r);
    const existing = buckets.get(k);
    if (existing) {
      existing.total += 1;
      existing.defaults += r.DEFAULT_NEXT_MONTH;
      existing.sumLimit += r.LIMIT_BAL;
    } else {
      buckets.set(k, {
        total: 1,
        defaults: r.DEFAULT_NEXT_MONTH,
        sumLimit: r.LIMIT_BAL,
      });
    }
  }

  const threshold = options?.smallSampleThreshold ?? 40;
  const rows: GroupBreakdown[] = [];

  buckets.forEach((stats, key) => {
    const nonDefaults = stats.total - stats.defaults;
    rows.push({
      key,
      label: options?.labelFn ? options.labelFn(key) : key,
      total: stats.total,
      defaults: stats.defaults,
      nonDefaults,
      defaultRate: stats.total > 0 ? (stats.defaults / stats.total) * 100 : 0,
      shareOfTotal: totalAll > 0 ? (stats.total / totalAll) * 100 : 0,
      avgLimit: stats.total > 0 ? stats.sumLimit / stats.total : 0,
      isSmallSample: stats.total < threshold,
    });
  });

  if (options?.order && options.order.length > 0) {
    const orderMap = new Map(options.order.map((v, idx) => [v, idx]));
    rows.sort((a, b) => {
      const ia = orderMap.get(a.key) ?? Number.MAX_SAFE_INTEGER;
      const ib = orderMap.get(b.key) ?? Number.MAX_SAFE_INTEGER;
      if (ia !== ib) return ia - ib;
      return a.key.localeCompare(b.key);
    });
  } else if (options?.sortByRateDesc) {
    rows.sort((a, b) => b.defaultRate - a.defaultRate || b.total - a.total);
  }

  return rows;
}

export function computeRepaymentBreakdown(
  records: CreditRecord[],
  payColumn: PayColumn,
  groupSevereDelays = false
): GroupBreakdown[] {
  const keyFn = (r: CreditRecord): string => {
    const val = r[payColumn];
    if (groupSevereDelays && val >= 3) return '3+';
    return String(val);
  };

  const rows = computeGroupBreakdown(records, keyFn, {
    labelFn: (k) => {
      if (k === '3+') return '3+ mo delay';
      return formatPayStatusShort(Number(k));
    },
    smallSampleThreshold: 30,
  });

  const numericRank = (k: string): number => (k === '3+' ? 3 : Number(k));
  rows.sort((a, b) => numericRank(a.key) - numericRank(b.key));
  return rows;
}

export function computeDefaultDistribution(records: CreditRecord[]): GroupBreakdown[] {
  return computeGroupBreakdown(records, (r) => r.DEFAULT_LABEL, {
    order: ['No default', 'Default'],
    smallSampleThreshold: 1,
  });
}

export function computeDataQualityReport(records: CreditRecord[], rawLines: string[]): DataQualityReport {
  const rowCount = records.length;
  const uniqueRaw = new Set(rawLines);
  const duplicateRows = rawLines.length > 0 ? rawLines.length - uniqueRaw.size : 0;

  let targetMismatches = 0;
  let negativeBillRows = 0;
  let allZeroBillRows = 0;
  let allZeroPayRows = 0;
  let ageMin = rowCount > 0 ? Infinity : 0;
  let ageMax = rowCount > 0 ? -Infinity : 0;
  let limitMin = rowCount > 0 ? Infinity : 0;
  let limitMax = rowCount > 0 ? -Infinity : 0;

  for (let i = 0; i < rowCount; i += 1) {
    const r = records[i];
    const expectedLabel = r.DEFAULT_NEXT_MONTH === 1 ? 'Default' : 'No default';
    if (r.DEFAULT_LABEL !== expectedLabel) targetMismatches += 1;

    const bills = [r.BILL_AMT1, r.BILL_AMT2, r.BILL_AMT3, r.BILL_AMT4, r.BILL_AMT5, r.BILL_AMT6];
    const pays = [r.PAY_AMT1, r.PAY_AMT2, r.PAY_AMT3, r.PAY_AMT4, r.PAY_AMT5, r.PAY_AMT6];
    if (bills.some((b) => b < 0)) negativeBillRows += 1;
    if (bills.every((b) => b === 0)) allZeroBillRows += 1;
    if (pays.every((p) => p === 0)) allZeroPayRows += 1;

    if (r.AGE < ageMin) ageMin = r.AGE;
    if (r.AGE > ageMax) ageMax = r.AGE;
    if (r.LIMIT_BAL < limitMin) limitMin = r.LIMIT_BAL;
    if (r.LIMIT_BAL > limitMax) limitMax = r.LIMIT_BAL;
  }

  const fmtNum = (n: number) => Math.round(n).toLocaleString('en-US');

  const numSummary = (vals: number[]): { min: number; max: number; mean: number; med: number; neg: number; zero: number; uniq: number } => {
    if (vals.length === 0) return { min: 0, max: 0, mean: 0, med: 0, neg: 0, zero: 0, uniq: 0 };
    let min = Infinity;
    let max = -Infinity;
    let sum = 0;
    let neg = 0;
    let zero = 0;
    const u = new Set<number>();
    for (let i = 0; i < vals.length; i += 1) {
      const v = vals[i];
      if (v < min) min = v;
      if (v > max) max = v;
      sum += v;
      if (v < 0) neg += 1;
      if (v === 0) zero += 1;
      u.add(v);
    }
    return {
      min,
      max,
      mean: sum / vals.length,
      med: medianOf(vals),
      neg,
      zero,
      uniq: u.size,
    };
  };

  const makeNumCol = (
    name: keyof CreditRecord,
    dataType: ColumnAuditItem['dataType'],
    role: ColumnAuditItem['role'],
    recommendation: ColumnAuditItem['recommendation'],
    note: string
  ): ColumnAuditItem => {
    const vals = records.map((r) => Number(r[name]));
    const s = numSummary(vals);
    return {
      name,
      dataType,
      role,
      blanks: 0,
      uniqueCount: s.uniq,
      summary: `Min ${fmtNum(s.min)} · Max ${fmtNum(s.max)} · Mean ${fmtNum(s.mean)} · Med ${fmtNum(s.med)}`,
      negatives: s.neg,
      zeros: s.zero,
      recommendation,
      note,
    };
  };

  const makeCatCol = (
    name: keyof CreditRecord,
    dataType: ColumnAuditItem['dataType'],
    role: ColumnAuditItem['role'],
    recommendation: ColumnAuditItem['recommendation'],
    note: string
  ): ColumnAuditItem => {
    const counts = new Map<string, number>();
    let blanks = 0;
    for (let i = 0; i < records.length; i += 1) {
      const v = String(records[i][name]);
      if (v.trim() === '') blanks += 1;
      counts.set(v, (counts.get(v) ?? 0) + 1);
    }
    const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
    const preview = sorted
      .slice(0, 4)
      .map(([k, c]) => `${k} (${c.toLocaleString('en-US')})`)
      .join(', ');
    return {
      name,
      dataType,
      role,
      blanks,
      uniqueCount: counts.size,
      summary: preview + (sorted.length > 4 ? ` +${sorted.length - 4} more` : ''),
      negatives: 0,
      zeros: 0,
      recommendation,
      note,
    };
  };

  const columns: ColumnAuditItem[] = [
    makeNumCol(
      'LIMIT_BAL',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Use with Care',
      'Use for Average Credit Limit KPI. In charts, prefer CREDIT_LIMIT_GROUP because raw values span 62+ unique amounts and are right-skewed.'
    ),
    makeCatCol(
      'GENDER',
      'Categorical',
      'Dimension',
      'Primary Chart',
      'Clean binary category with no blanks. Suitable for bar comparison and interactive filter control.'
    ),
    makeCatCol(
      'EDUCATION',
      'Categorical',
      'Dimension',
      'Primary Chart',
      'Other/Unknown is a very small group; label sample size clearly so percentages are not over-interpreted.'
    ),
    makeCatCol(
      'MARRIAGE',
      'Categorical',
      'Dimension',
      'Primary Chart',
      'Useful secondary filter and chart breakdown; Other/Unknown represents ~1.2% of records.'
    ),
    makeNumCol(
      'AGE',
      'Integer',
      'Feature (Numeric)',
      'Use with Care',
      'Range 21–74. Avoid plotting raw age as 50+ bars on overview dashboards; use AGE_GROUP instead to reduce noise and avoid collinearity with AGE_GROUP.'
    ),
    makeNumCol(
      'PAY_0',
      'Integer',
      'Feature (Ordinal)',
      'Primary Chart',
      'Most recent repayment status (note: dataset uses PAY_0, skipping PAY_1). Strongly associated with observed default rate. Group 3+ delays in presentations due to small counts.'
    ),
    makeNumCol(
      'PAY_2',
      'Integer',
      'Feature (Ordinal)',
      'Aggregate First',
      'Prior repayment status (2 months earlier). Correlated with PAY_0; inspect via month switcher or aggregate delayed months.'
    ),
    makeNumCol(
      'PAY_3',
      'Integer',
      'Feature (Ordinal)',
      'Aggregate First',
      'Prior repayment status (3 months earlier). Correlated with neighboring PAY_* columns.'
    ),
    makeNumCol(
      'PAY_4',
      'Integer',
      'Feature (Ordinal)',
      'Aggregate First',
      'Prior repayment status (4 months earlier). Correlated with neighboring PAY_* columns.'
    ),
    makeNumCol(
      'PAY_5',
      'Integer',
      'Feature (Ordinal)',
      'Aggregate First',
      'Prior repayment status (5 months earlier). Correlated with neighboring PAY_* columns.'
    ),
    makeNumCol(
      'PAY_6',
      'Integer',
      'Feature (Ordinal)',
      'Aggregate First',
      'Oldest repayment status (6 months earlier). Correlated with neighboring PAY_* columns.'
    ),
    makeNumCol(
      'BILL_AMT1',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Contains negative values (overpayments/credits) and strong skew. Do not chart raw bill totals unaggregated alongside KPIs.'
    ),
    makeNumCol(
      'BILL_AMT2',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Monthly statement balance; highly collinear with adjacent BILL_AMT columns and includes negative credits.'
    ),
    makeNumCol(
      'BILL_AMT3',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Monthly statement balance; includes negative credits. Prefer 6-month average or utilization ratio.'
    ),
    makeNumCol(
      'BILL_AMT4',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Monthly statement balance; highly collinear with adjacent BILL_AMT columns and includes negative credits.'
    ),
    makeNumCol(
      'BILL_AMT5',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Monthly statement balance; highly collinear with adjacent BILL_AMT columns and includes negative credits.'
    ),
    makeNumCol(
      'BILL_AMT6',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Monthly statement balance; includes negative credits and highest share of zero balances.'
    ),
    makeNumCol(
      'PAY_AMT1',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Right-skewed with extreme outliers and many zeros. Summarize as average payment or payment-to-bill ratio.'
    ),
    makeNumCol(
      'PAY_AMT2',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Right-skewed payment amount with high maximum outlier; avoid raw sums in overview charts.'
    ),
    makeNumCol(
      'PAY_AMT3',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Right-skewed payment amount; aggregate before visualizing.'
    ),
    makeNumCol(
      'PAY_AMT4',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Right-skewed payment amount; aggregate before visualizing.'
    ),
    makeNumCol(
      'PAY_AMT5',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Right-skewed payment amount; aggregate before visualizing.'
    ),
    makeNumCol(
      'PAY_AMT6',
      'Numeric (Currency)',
      'Feature (Numeric)',
      'Aggregate First',
      'Right-skewed payment amount; highest count of zero payments among PAY_AMT1–6.'
    ),
    makeNumCol(
      'DEFAULT_NEXT_MONTH',
      'Binary (0/1)',
      'Target (Metric)',
      'Target Only',
      'Binary outcome variable (1 = Default, 0 = No default). Use for Default Customers and Default Rate formulas—never as a predictor input.'
    ),
    makeCatCol(
      'DEFAULT_LABEL',
      'Categorical',
      'Target Label',
      'Exclude as Predictor',
      'Exact text duplicate of DEFAULT_NEXT_MONTH. Ideal for Donut chart/legend/filter, but including it as a model feature causes 100% target leakage.'
    ),
    makeCatCol(
      'AGE_GROUP',
      'Ordered Bucket',
      'Dimension',
      'Primary Chart',
      'Derived from AGE with Unicode en-dash (–). Ideal for Looker Studio bar chart, but requires a manual CASE sort order.'
    ),
    makeCatCol(
      'CREDIT_LIMIT_GROUP',
      'Ordered Bucket',
      'Dimension',
      'Primary Chart',
      'Derived from LIMIT_BAL with Unicode ≤ and en-dash (–). Ideal for Looker Studio chart with a CASE sort order; avoid mixing with raw LIMIT_BAL in linear models.'
    ),
  ];

  return {
    rowCount,
    columnCount: EXPECTED_HEADERS.length,
    totalBlanks: columns.reduce((acc, c) => acc + c.blanks, 0),
    duplicateRows,
    targetMismatches,
    negativeBillRows,
    allZeroBillRows,
    allZeroPayRows,
    ageMin,
    ageMax,
    limitMin,
    limitMax,
    columns,
  };
}

/** Generate strictly factual, non-causal observational insights from current slice */
export function computeObservationalInsights(records: CreditRecord[], payColumn: PayColumn = 'PAY_0'): ObservationalInsight[] {
  if (records.length === 0) return [];
  const kpis = computeKpis(records);
  const insights: ObservationalInsight[] = [];

  const payRows = computeRepaymentBreakdown(records, payColumn, true);
  const onTime = payRows.find((r) => r.key === '0');
  const delay2 = payRows.find((r) => r.key === '2');
  if (onTime && delay2) {
    insights.push({
      id: 'repayment-gap',
      title: 'Repayment status shows the largest rate gap',
      detail: `In ${payColumn}, accounts coded 0 (on time / revolving) show a ${onTime.defaultRate.toFixed(1)}% default rate (n=${onTime.total.toLocaleString('en-US')}), compared with ${delay2.defaultRate.toFixed(1)}% for code 2 (2-month delay, n=${delay2.total.toLocaleString('en-US')}).`,
      caution: 'Observed association only — does not establish causation.',
    });
  }

  const limitRows = computeGroupBreakdown(records, (r) => r.CREDIT_LIMIT_GROUP, { order: CREDIT_LIMIT_ORDER });
  const lowest = limitRows.find((r) => r.key === '≤50k');
  const highest = limitRows.find((r) => r.key === '>350k');
  if (lowest && highest) {
    insights.push({
      id: 'limit-pattern',
      title: 'Lower credit limits show higher default rates',
      detail: `Accounts in ${lowest.key} have an observed default rate of ${lowest.defaultRate.toFixed(1)}% (n=${lowest.total.toLocaleString('en-US')}), vs. ${highest.defaultRate.toFixed(1)}% in ${highest.key} (n=${highest.total.toLocaleString('en-US')}).`,
    });
  } else if (kpis.defaultCustomers > 0 && kpis.nonDefaultCustomers > 0) {
    insights.push({
      id: 'limit-mean',
      title: 'Average credit limit differs by outcome',
      detail: `Defaulting accounts average ${Math.round(kpis.avgLimitDefault).toLocaleString('en-US')} compared with ${Math.round(kpis.avgLimitNonDefault).toLocaleString('en-US')} for non-defaulting accounts.`,
    });
  }

  const eduRows = computeGroupBreakdown(records, (r) => r.EDUCATION, { order: EDUCATION_ORDER }).filter((r) => r.total >= 50);
  if (eduRows.length >= 2) {
    const sortedEdu = [...eduRows].sort((a, b) => b.defaultRate - a.defaultRate);
    const top = sortedEdu[0];
    const bottom = sortedEdu[sortedEdu.length - 1];
    insights.push({
      id: 'education-range',
      title: 'Moderate spread across education groups',
      detail: `Among groups with n≥50, ${top.key} shows the highest rate (${top.defaultRate.toFixed(1)}%, n=${top.total.toLocaleString('en-US')}) and ${bottom.key} the lowest (${bottom.defaultRate.toFixed(1)}%, n=${bottom.total.toLocaleString('en-US')}).`,
      caution: 'Exclude tiny groups (e.g., Other/Unknown) from headline rankings.',
    });
  }

  return insights;
}

/** Escape CSV field and build downloadable CSV string */
export function serializeRecordsToCsv(records: CreditRecord[]): string {
  const escape = (val: string | number): string => {
    const s = String(val);
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const headerLine = EXPECTED_HEADERS.join(',');
  const lines = records.map((r) => EXPECTED_HEADERS.map((h) => escape(r[h])).join(','));
  return '\uFEFF' + [headerLine, ...lines].join('\n');
}

export function formatCurrency(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

export function formatPercent(value: number, digits = 2): string {
  return `${value.toFixed(digits)}%`;
}
