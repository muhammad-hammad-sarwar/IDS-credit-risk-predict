import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  parseCreditCsv,
  filterRecords,
  computeKpis,
  computeGroupBreakdown,
  computeRepaymentBreakdown,
  computeDataQualityReport,
  EMPTY_FILTERS,
  AGE_GROUP_ORDER,
  CREDIT_LIMIT_ORDER,
  EDUCATION_ORDER,
  serializeRecordsToCsv,
} from './creditData.ts';

const CSV_PATH = path.resolve(process.cwd(), 'public/assets/aistudio/power_bi_dashboard_3000_5356c226.csv');
const csvText = fs.readFileSync(CSV_PATH, 'utf-8');
const parsed = parseCreditCsv(csvText);

describe('creditData parsing and reconciliation (3,000-row sample)', () => {
  it('parses all 3,000 records and 27 headers without loss', () => {
    assert.equal(parsed.headers.length, 27);
    assert.equal(parsed.records.length, 3000);
    assert.ok(parsed.headers.includes('PAY_0'));
    assert.ok(!parsed.headers.includes('PAY_1'));
    assert.ok(parsed.headers.includes('CREDIT_LIMIT_GROUP'));
    assert.ok(parsed.headers.includes('AGE_GROUP'));
  });

  it('matches exact baseline KPI metrics from CSV profiling', () => {
    const kpis = computeKpis(parsed.records);
    assert.equal(kpis.totalCustomers, 3000);
    assert.equal(kpis.defaultCustomers, 664);
    assert.equal(kpis.nonDefaultCustomers, 2336);
    assert.ok(Math.abs(kpis.defaultRate - 22.1333) < 0.005);
    assert.ok(Math.abs(kpis.avgCreditLimit - 167033.33) < 0.05);
    assert.equal(kpis.medianCreditLimit, 140000);
  });

  it('handles Unicode bucket labels and preserves ordinal ordering', () => {
    const ages = computeGroupBreakdown(parsed.records, (r) => r.AGE_GROUP, { order: AGE_GROUP_ORDER });
    assert.deepEqual(
      ages.map((a) => a.key),
      ['21–29', '30–39', '40–49', '50–59', '60+']
    );
    assert.equal(ages.reduce((acc, a) => acc + a.total, 0), 3000);

    const limits = computeGroupBreakdown(parsed.records, (r) => r.CREDIT_LIMIT_GROUP, { order: CREDIT_LIMIT_ORDER });
    assert.deepEqual(
      limits.map((l) => l.key),
      ['≤50k', '50k–100k', '100k–200k', '200k–350k', '>350k']
    );
    const lowTier = limits.find((l) => l.key === '≤50k');
    assert.equal(lowTier?.total, 768);
    assert.equal(lowTier?.defaults, 250);
  });

  it('verifies education, gender, and PAY_0 breakdowns reconcile exactly', () => {
    const edu = computeGroupBreakdown(parsed.records, (r) => r.EDUCATION, { order: EDUCATION_ORDER });
    assert.equal(edu.find((e) => e.key === 'University')?.total, 1461);
    assert.equal(edu.find((e) => e.key === 'Other/Unknown')?.total, 35);

    const pay0 = computeRepaymentBreakdown(parsed.records, 'PAY_0', false);
    const code2 = pay0.find((p) => p.key === '2');
    assert.equal(code2?.total, 265);
    assert.equal(code2?.defaults, 191);
    assert.ok(Math.abs((code2?.defaultRate ?? 0) - 72.075) < 0.05);

    const pay0Grouped = computeRepaymentBreakdown(parsed.records, 'PAY_0', true);
    const severe = pay0Grouped.find((p) => p.key === '3+');
    assert.equal(severe?.total, 29 + 2 + 2 + 4 + 1 + 2);
  });

  it('filters records accurately and handles zero-match slices safely', () => {
    const femaleGrad = filterRecords(parsed.records, {
      ...EMPTY_FILTERS,
      gender: 'Female',
      education: 'Graduate school',
    });
    assert.ok(femaleGrad.length > 0 && femaleGrad.length < 3000);
    assert.ok(femaleGrad.every((r) => r.GENDER === 'Female' && r.EDUCATION === 'Graduate school'));

    const empty = filterRecords(parsed.records, {
      ...EMPTY_FILTERS,
      gender: 'Nonexistent',
    });
    const emptyKpis = computeKpis(empty);
    assert.equal(emptyKpis.totalCustomers, 0);
    assert.equal(emptyKpis.defaultRate, 0);
    assert.equal(emptyKpis.avgCreditLimit, 0);
  });

  it('computes accurate data quality audit metrics', () => {
    const audit = computeDataQualityReport(parsed.records, parsed.rawLines);
    assert.equal(audit.rowCount, 3000);
    assert.equal(audit.columnCount, 27);
    assert.equal(audit.totalBlanks, 0);
    assert.equal(audit.duplicateRows, 3);
    assert.equal(audit.targetMismatches, 0);
    assert.equal(audit.negativeBillRows, 189);
    assert.equal(audit.allZeroBillRows, 102);
    assert.equal(audit.allZeroPayRows, 161);
  });

  it('serializes CSV round-trip with UTF-8 BOM', () => {
    const sample = parsed.records.slice(0, 5);
    const out = serializeRecordsToCsv(sample);
    assert.ok(out.startsWith('\uFEFFLIMIT_BAL,GENDER,'));
    const re = parseCreditCsv(out);
    assert.equal(re.records.length, 5);
    assert.equal(re.records[0].CREDIT_LIMIT_GROUP, sample[0].CREDIT_LIMIT_GROUP);
  });
});
