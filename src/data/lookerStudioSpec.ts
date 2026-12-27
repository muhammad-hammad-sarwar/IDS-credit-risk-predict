export interface CalculatedFieldSpec {
  name: string;
  dataType: string;
  formula: string;
  purpose: string;
}

export interface ChartBlueprintSpec {
  id: string;
  section: 'KPI Scorecards' | 'Distribution & Demographics' | 'Risk & Repayment';
  title: string;
  chartType: string;
  dimension: string;
  metric: string;
  aggregation: string;
  sortBy: string;
  calculatedFields: string[];
  filtersAndNotes: string;
}

export interface StepGuideItem {
  step: number;
  title: string;
  detail: string;
}

export interface ExcludedColumnSpec {
  column: string;
  status: 'Do Not Use as Predictor' | 'Aggregate Before Charting' | 'Avoid Raw Axis / Collinearity' | 'Interpret with Caution';
  reason: string;
  recommendedAlternative: string;
}

export const THEME_TOKENS_GUIDE = [
  { label: 'Canvas Background', hex: '#F4F7F5', usage: 'Report page background' },
  { label: 'Card Surface', hex: '#FFFFFF', usage: 'Scorecards and chart containers (1px border #DCE4DD)' },
  { label: 'Primary Accent', hex: '#14532D', usage: 'Headers, active filters, primary bars, No-default series' },
  { label: 'Secondary Accent', hex: '#1F7A4C', usage: 'Average credit limit bars and supporting highlights' },
  { label: 'Risk Accent', hex: '#9A3412', usage: 'Default series and high-rate contrast (always paired with text)' },
];

export const CALCULATED_FIELDS: CalculatedFieldSpec[] = [
  {
    name: 'Total Customers',
    dataType: 'Number',
    formula: 'COUNT(DEFAULT_NEXT_MONTH)',
    purpose: 'Counts every account row after filters apply. Equivalent to Record Count when there are no blanks.',
  },
  {
    name: 'Default Customers',
    dataType: 'Number',
    formula: 'SUM(DEFAULT_NEXT_MONTH)',
    purpose: 'Since DEFAULT_NEXT_MONTH is strictly 0 or 1, SUM gives the exact count of defaulting accounts.',
  },
  {
    name: 'Non-Default Customers',
    dataType: 'Number',
    formula: 'COUNT(DEFAULT_NEXT_MONTH) - SUM(DEFAULT_NEXT_MONTH)',
    purpose: 'Exact count of accounts coded 0 (No default).',
  },
  {
    name: 'Default Rate',
    dataType: 'Percent (0.0%)',
    formula: 'SUM(DEFAULT_NEXT_MONTH) / COUNT(DEFAULT_NEXT_MONTH)',
    purpose: 'Observed default proportion within the current dimension group or filter slice. Set Display Format to Percent.',
  },
  {
    name: 'Credit Limit Sort Order',
    dataType: 'Number',
    formula: `CASE
  WHEN CREDIT_LIMIT_GROUP = "≤50k" THEN 1
  WHEN CREDIT_LIMIT_GROUP = "50k–100k" THEN 2
  WHEN CREDIT_LIMIT_GROUP = "100k–200k" THEN 3
  WHEN CREDIT_LIMIT_GROUP = "200k–350k" THEN 4
  WHEN CREDIT_LIMIT_GROUP = ">350k" THEN 5
  ELSE 99
END`,
    purpose: 'Prevents alphabetical sorting in Looker Studio so credit tiers appear lowest to highest. Preserves Unicode ≤ and en-dash (–).',
  },
  {
    name: 'Age Group Sort Order',
    dataType: 'Number',
    formula: `CASE
  WHEN AGE_GROUP = "21–29" THEN 1
  WHEN AGE_GROUP = "30–39" THEN 2
  WHEN AGE_GROUP = "40–49" THEN 3
  WHEN AGE_GROUP = "50–59" THEN 4
  WHEN AGE_GROUP = "60+" THEN 5
  ELSE 99
END`,
    purpose: 'Forces chronological bucket order on the horizontal axis.',
  },
  {
    name: 'PAY_0 Status Label',
    dataType: 'Text',
    formula: `CASE
  WHEN PAY_0 = -2 THEN "-2 No use"
  WHEN PAY_0 = -1 THEN "-1 Paid full"
  WHEN PAY_0 = 0 THEN "0 On time"
  WHEN PAY_0 = 1 THEN "1 mo delay"
  WHEN PAY_0 = 2 THEN "2 mo delay"
  WHEN PAY_0 >= 3 THEN "3+ mo delay"
  ELSE "Other"
END`,
    purpose: 'Translates raw PAY_0 integers into readable labels and groups rare codes 3–8 (small counts) so rates are not noisy.',
  },
  {
    name: 'PAY_0 Sort Key',
    dataType: 'Number',
    formula: `CASE
  WHEN PAY_0 >= 3 THEN 3
  ELSE PAY_0
END`,
    purpose: 'Keeps repayment status ordered from -2 up to 3+ mo delay.',
  },
  {
    name: 'Average Bill (6M)',
    dataType: 'Number / Currency',
    formula: '(BILL_AMT1 + BILL_AMT2 + BILL_AMT3 + BILL_AMT4 + BILL_AMT5 + BILL_AMT6) / 6',
    purpose: 'Replaces six collinear statement columns with one summary measure per customer.',
  },
  {
    name: 'Average Payment (6M)',
    dataType: 'Number / Currency',
    formula: '(PAY_AMT1 + PAY_AMT2 + PAY_AMT3 + PAY_AMT4 + PAY_AMT5 + PAY_AMT6) / 6',
    purpose: 'Summarizes six skewed payment columns into one cleaner average.',
  },
  {
    name: 'Delayed Months Count (PAY_0–6)',
    dataType: 'Number',
    formula: '(CASE WHEN PAY_0 > 0 THEN 1 ELSE 0 END) + (CASE WHEN PAY_2 > 0 THEN 1 ELSE 0 END) + (CASE WHEN PAY_3 > 0 THEN 1 ELSE 0 END) + (CASE WHEN PAY_4 > 0 THEN 1 ELSE 0 END) + (CASE WHEN PAY_5 > 0 THEN 1 ELSE 0 END) + (CASE WHEN PAY_6 > 0 THEN 1 ELSE 0 END)',
    purpose: 'Counts how many of the 6 tracked months (note: PAY_1 does not exist) had a payment delay (> 0).',
  },
];

export const CHART_BLUEPRINTS: ChartBlueprintSpec[] = [
  {
    id: 'kpi-total',
    section: 'KPI Scorecards',
    title: 'KPI 1: Total Customers',
    chartType: 'Scorecard',
    dimension: 'None (aggregate across report)',
    metric: 'Total Customers (or Record Count)',
    aggregation: 'COUNT',
    sortBy: 'N/A',
    calculatedFields: ['Total Customers'],
    filtersAndNotes: 'Responds to all drop-down filter controls. Format as #,##0. Matches 3,000 in power_bi_dashboard_3000.csv.',
  },
  {
    id: 'kpi-default',
    section: 'KPI Scorecards',
    title: 'KPI 2: Default Customers',
    chartType: 'Scorecard',
    dimension: 'None',
    metric: 'Default Customers',
    aggregation: 'SUM(DEFAULT_NEXT_MONTH)',
    sortBy: 'N/A',
    calculatedFields: ['Default Customers'],
    filtersAndNotes: 'Equals 664 across all 3,000 rows. Style label clearly as "DEFAULT_NEXT_MONTH = 1".',
  },
  {
    id: 'kpi-rate',
    section: 'KPI Scorecards',
    title: 'KPI 3: Default Rate',
    chartType: 'Scorecard',
    dimension: 'None',
    metric: 'Default Rate',
    aggregation: 'Calculated Ratio (SUM / COUNT)',
    sortBy: 'N/A',
    calculatedFields: ['Default Rate'],
    filtersAndNotes: 'Set Data Type to Percent (2 decimals). Shows 22.13% on the full 3,000-row sample. Never use AVG of a pre-computed % field.',
  },
  {
    id: 'kpi-limit',
    section: 'KPI Scorecards',
    title: 'KPI 4: Average Credit Limit',
    chartType: 'Scorecard',
    dimension: 'None',
    metric: 'LIMIT_BAL',
    aggregation: 'AVG (Average)',
    sortBy: 'N/A',
    calculatedFields: [],
    filtersAndNotes: 'Shows 167,033 on the 3,000-row sample. Note median (140,000) in subtitle because LIMIT_BAL is right-skewed.',
  },
  {
    id: 'chart-dist',
    section: 'Distribution & Demographics',
    title: 'Default Distribution',
    chartType: 'Donut Chart',
    dimension: 'DEFAULT_LABEL',
    metric: 'Record Count',
    aggregation: 'COUNT',
    sortBy: 'Record Count (Descending)',
    calculatedFields: [],
    filtersAndNotes: 'Show both percentage and absolute value in tooltip/legend. Color "No default" = #14532D, "Default" = #9A3412.',
  },
  {
    id: 'chart-age',
    section: 'Distribution & Demographics',
    title: 'Default Rate by Age Group',
    chartType: 'Combo Chart (Bars + Line) or Column Chart',
    dimension: 'AGE_GROUP',
    metric: 'Default Rate (bars or line); optional Record Count (secondary axis)',
    aggregation: 'Calculated Ratio (SUM / COUNT) & COUNT',
    sortBy: 'Age Group Sort Order (Ascending)',
    calculatedFields: ['Default Rate', 'Age Group Sort Order'],
    filtersAndNotes: 'Flag 60+ as small sample (n=40 in the 3,000-row file). Do not use raw AGE as x-axis to avoid 50 sparse bars.',
  },
  {
    id: 'chart-edu',
    section: 'Distribution & Demographics',
    title: 'Default Rate by Education',
    chartType: 'Horizontal Bar Chart',
    dimension: 'EDUCATION',
    metric: 'Default Rate (tooltip: Record Count, Default Customers)',
    aggregation: 'Calculated Ratio (SUM / COUNT)',
    sortBy: 'Default Rate (Descending)',
    calculatedFields: ['Default Rate', 'Default Customers'],
    filtersAndNotes: 'Add footnote: "Other/Unknown has n=35 — interpret rate cautiously."',
  },
  {
    id: 'chart-gender',
    section: 'Distribution & Demographics',
    title: 'Default Rate by Gender',
    chartType: 'Column Chart (or 100% Stacked Bar)',
    dimension: 'GENDER',
    metric: 'Default Rate (or Record Count broken down by DEFAULT_LABEL)',
    aggregation: 'Calculated Ratio (SUM / COUNT)',
    sortBy: 'GENDER (Ascending)',
    calculatedFields: ['Default Rate'],
    filtersAndNotes: 'Start Y-axis at 0% so the difference between Female (21.44%) and Male (23.21%) is not visually exaggerated.',
  },
  {
    id: 'chart-pay',
    section: 'Risk & Repayment',
    title: 'Default Rate by Repayment Status (PAY_0)',
    chartType: 'Combo Chart (Column + Line)',
    dimension: 'PAY_0 Status Label (grouped 3+)',
    metric: 'Default Rate (bar) & Total Customers (secondary axis / tooltip)',
    aggregation: 'Calculated Ratio (SUM / COUNT) & COUNT',
    sortBy: 'PAY_0 Sort Key (Ascending)',
    calculatedFields: ['PAY_0 Status Label', 'PAY_0 Sort Key', 'Default Rate', 'Total Customers'],
    filtersAndNotes: 'Use optional parameter/dimension control if demonstrating PAY_2–PAY_6. Note PAY_1 does not exist in this CSV.',
  },
  {
    id: 'chart-limit',
    section: 'Risk & Repayment',
    title: 'Default Rate by Credit Limit Group',
    chartType: 'Column Chart',
    dimension: 'CREDIT_LIMIT_GROUP',
    metric: 'Default Rate (tooltip: Record Count, AVG LIMIT_BAL)',
    aggregation: 'Calculated Ratio (SUM / COUNT)',
    sortBy: 'Credit Limit Sort Order (Ascending)',
    calculatedFields: ['Default Rate', 'Credit Limit Sort Order'],
    filtersAndNotes: 'Shows inverse association (32.55% for ≤50k vs. 11.49% for >350k). Always verify Unicode ≤ and – match the sheet verbatim.',
  },
];

export const GOOGLE_SHEETS_STEPS: StepGuideItem[] = [
  {
    step: 1,
    title: 'Upload CSV to Google Sheets with UTF-8 encoding',
    detail:
      'Open Google Drive → New → Google Sheets → File → Import → Upload → select power_bi_dashboard_3000.csv (or bi_dashboard_data.csv). Choose "Replace current sheet", Separator type "Comma", and leave "Convert text to numbers, dates, and formulas" checked.',
  },
  {
    step: 2,
    title: 'Verify Unicode symbols & column headers in Row 1',
    detail:
      'Confirm Row 1 contains all 27 exact headers with no extra spaces or blank title rows above it. Check CREDIT_LIMIT_GROUP still shows ≤50k and en-dashes (–), and AGE_GROUP shows 21–29 (not corrupted characters like Ã¢â‚¬â€œ or converted dates).',
  },
  {
    step: 3,
    title: 'Check numeric formatting & remove blank trailing rows',
    detail:
      'Ensure LIMIT_BAL, AGE, PAY_0–PAY_6, BILL_AMT1–6, PAY_AMT1–6, and DEFAULT_NEXT_MONTH are formatted as plain Numbers (not Text). Confirm there are 3,001 total rows (header + 3,000 accounts) and delete any empty rows below.',
  },
  {
    step: 4,
    title: 'Connect Google Sheet to Looker Studio',
    detail:
      'Go to lookerstudio.google.com → Create → Report → select the "Google Sheets" connector → authorize your Google account → pick your spreadsheet and worksheet tab. Check "Use first row as headers" and "Include hidden and filtered cells", then click Add.',
  },
  {
    step: 5,
    title: 'Audit field data types in Data Source schema',
    detail:
      'Click Resource → Manage added data sources → Edit. Verify DEFAULT_NEXT_MONTH, LIMIT_BAL, AGE, PAY_0–PAY_6, BILL_AMT1–6, and PAY_AMT1–6 are Number (not Text). Set GENDER, EDUCATION, MARRIAGE, DEFAULT_LABEL, AGE_GROUP, and CREDIT_LIMIT_GROUP to Text. Set Default Aggregation of LIMIT_BAL to Average and DEFAULT_NEXT_MONTH to Sum.',
  },
  {
    step: 6,
    title: 'Refresh & performance notes',
    detail:
      'Looker Studio caches Google Sheets data for ~15 minutes by default. If you update rows in Sheets (e.g., switching from the 3,000-row sample to the 30,000-row file), click Refresh data (⟳) in the report toolbar or turn on Data Freshness settings. Note: 30,000 rows × 27 cols stays well below Google Sheets’ 10M-cell limit.',
  },
];

export const RECREATION_STEPS: StepGuideItem[] = [
  {
    step: 1,
    title: 'Set canvas size & clean light theme',
    detail:
      'In Looker Studio, open Theme and layout → Layout. Set Canvas Size to Widescreen 16:9 (1280 × 720 or 1440 × 900 for scrolling). Set Background color to #F4F7F5, Primary chart color #14532D, Secondary #1F7A4C, Risk/Default #9A3412, and font family to a clean sans-serif.',
  },
  {
    step: 2,
    title: 'Add report header & row of drop-down filters',
    detail:
      'Insert a Text box for the title "Credit Card Default Prediction & Risk Analysis" and a subtle subtitle noting the source file and observational scope. Directly beneath, place Insert → Drop-down list controls for: GENDER, EDUCATION, MARRIAGE, AGE_GROUP, CREDIT_LIMIT_GROUP, PAY_0 Status Label, and DEFAULT_LABEL. Check "Enable search" on none (short lists).',
  },
  {
    step: 3,
    title: 'Create calculated fields before building charts',
    detail:
      'Open Resource → Manage added data sources → Edit → Add a field. Add the fields from the Calculated Fields table below (Total Customers, Default Customers, Default Rate, Credit Limit Sort Order, Age Group Sort Order, PAY_0 Status Label, PAY_0 Sort Key). Click Save and Done.',
  },
  {
    step: 4,
    title: 'Build the 4 KPI scorecards row',
    detail:
      'Insert 4 Scorecard charts across the top band with white fill (#FFFFFF), 1px border (#DCE4DD), rounded corner 8px, and crisp dark green/charcoal text. Assign Total Customers, Default Customers, Default Rate (Percent, 2 decimals), and Average LIMIT_BAL.',
  },
  {
    step: 5,
    title: 'Arrange the 6 core visuals in a balanced 2×3 grid',
    detail:
      'Row 1: Default Distribution (Donut) + Default Rate by Repayment Status (PAY_0 Combo). Row 2: Default Rate by Age Group (Column) + Default Rate by Credit Limit Group (Column). Row 3: Default Rate by Education (Horizontal Bar) + Default Rate by Gender (Column). Keep all rate Y-axes starting at 0%.',
  },
  {
    step: 6,
    title: 'Add sort keys, cross-filtering & footnotes',
    detail:
      'Apply Credit Limit Sort Order, Age Group Sort Order, and PAY_0 Sort Key as Sort fields (Ascending) — never sort ordinal buckets alphabetically. Enable "Cross-filtering" on the Donut and Bar charts for interactive exploration. Add a small bottom text box listing: (a) 3 duplicate rows noted in audit, (b) small-sample caution for 60+ / Other/Unknown / PAY_0≥3, and (c) "Observational associations only — not causal claims."',
  },
];

export const EXCLUDED_COLUMNS_GUIDE: ExcludedColumnSpec[] = [
  {
    column: 'DEFAULT_LABEL',
    status: 'Do Not Use as Predictor',
    reason: 'Exact 1-to-1 text copy of DEFAULT_NEXT_MONTH (0 mismatches). Using it as a model feature or risk factor explanation causes 100% target leakage.',
    recommendedAlternative: 'Use only as a chart legend, Donut dimension, or filter control.',
  },
  {
    column: 'DEFAULT_NEXT_MONTH',
    status: 'Do Not Use as Predictor',
    reason: 'This is the binary target outcome (1 = Default, 0 = No default). It cannot be used to explain itself as an independent variable.',
    recommendedAlternative: 'Use strictly in KPI metrics (SUM, COUNT, Default Rate formula).',
  },
  {
    column: 'BILL_AMT1 – BILL_AMT6',
    status: 'Aggregate Before Charting',
    reason: 'Contain negative balances (189 rows have ≥1 negative bill — overpayments/refunds/credits), strong right skew, and high month-to-month correlation. Plotting 6 raw columns creates unreadable clutter and misleading sums.',
    recommendedAlternative: 'Create Average Bill (6M) or Credit Utilization Ratio (BILL_AMT1 / LIMIT_BAL) after handling negatives.',
  },
  {
    column: 'PAY_AMT1 – PAY_AMT6',
    status: 'Aggregate Before Charting',
    reason: 'Heavily right-skewed with extreme outliers (e.g., max PAY_AMT2 = 1,215,471 vs. median 2,000) and many zero values (525–736 zeros per month). Raw sums misrepresent a typical customer.',
    recommendedAlternative: 'Use Average Payment (6M) or median / binned payment-to-bill ratio.',
  },
  {
    column: 'PAY_2 – PAY_6 (raw overview)',
    status: 'Aggregate Before Charting',
    reason: 'Strongly correlated with PAY_0 (the most recent month). Putting all six repayment charts simultaneously crowds the executive page and obscures the headline pattern. Note: PAY_1 is absent in this schema.',
    recommendedAlternative: 'Highlight PAY_0 on the overview page; offer a selector or create Delayed Months Count (PAY_0–6).',
  },
  {
    column: 'AGE & LIMIT_BAL (raw axes)',
    status: 'Avoid Raw Axis / Collinearity',
    reason: 'Raw AGE has 50 unique values (21–74) and LIMIT_BAL has 62+ skewed amounts. Using them on bar axes creates noisy, tiny-sample bars; using both raw and bucketed columns together in linear models causes multicollinearity.',
    recommendedAlternative: 'Use AGE_GROUP and CREDIT_LIMIT_GROUP for charts, and keep raw LIMIT_BAL for the Average Credit Limit KPI.',
  },
  {
    column: 'EDUCATION = Other/Unknown, MARRIAGE = Other/Unknown, AGE_GROUP = 60+, PAY_0 ≥ 3',
    status: 'Interpret with Caution',
    reason: 'Very small counts in the 3,000-row sample (n=35, n=36, n=40, and individual PAY_0 codes 4–8 have n=1 to n=4). A single account flips the default rate by 25–100 percentage points.',
    recommendedAlternative: 'Always show sample size (n) next to percentages and group PAY_0 codes ≥3 together.',
  },
];
