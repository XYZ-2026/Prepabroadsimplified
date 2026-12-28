// End-to-end check of the report a paying family receives, for every form: simulated
// answers → real scoring → report HTML → printed PDF. Uses the no-AI narrative template,
// so it costs nothing and gives the same result every run.
import { test, expect } from '@playwright/test';
import { bankFor, computeScores } from '../src/app/(main)/psychometric-test/scoring';
import { buildFallbackPersonalization } from '../src/app/(main)/psychometric-test/class10_personalization';
import { adaptReportData } from '../src/app/(main)/psychometric-test/report-engine/adapters';
import { buildUniversalExecutiveHTMLReport } from '../src/app/(main)/psychometric-test/class10_html_report_builder';
import { buildUniversalExecutiveSummaryHTMLReport } from '../src/app/(main)/psychometric-test/class10_executive_summary_builder';
import { getSampleStudent, SAMPLE_COMPARISON, SAMPLE_PARENT_PROFILE } from '../src/config/sample-report-data.config';
import type { EditorialScores } from '../src/app/(main)/psychometric-test/class10_editorial_engine';
import { validateReportDataConsistency } from '../src/app/(main)/psychometric-test/report-engine/validators/consistency-validator';
import { validateReportCompleteness } from '../src/app/(main)/psychometric-test/report-engine/validators/completeness-validator';

test.beforeEach(({}, info) => {
  test.skip(info.project.name !== 'desktop-1440x900', 'renders PDFs: run once');
});
test.setTimeout(180_000);

// Same answers every run: a simple seeded generator.
function answersFor(bank: ReturnType<typeof bankFor>, seed: number) {
  let s = seed;
  const next = () => (s = (s * 1103515245 + 12345) % 2 ** 31);
  return Object.fromEntries(bank.sections.flatMap((sec) => sec.questions).map((q) => [q.id, next() % q.options.length]));
}

const FORMS = [
  { variant: 'junior', sample: 'junior', stream: undefined },
  { variant: 'grade10', sample: 'grade10', stream: undefined },
  { variant: 'senior', sample: 'grade12', stream: 'science-pcm' },
  { variant: 'senior', sample: 'grade12', stream: 'commerce' },
  { variant: 'senior', sample: 'grade12', stream: 'humanities' },
] as const;

for (const form of FORMS) {
  test.describe(`${form.variant} ${form.stream ?? ''} report`, () => {
    const bank = bankFor(form.variant, form.stream);
    const scores: EditorialScores = computeScores(answersFor(bank, 7), bank, form.stream, form.variant);
    const student = { ...getSampleStudent(form.sample), name: 'Test Student', reportId: `CL-TEST-${form.variant}` };
    const data = adaptReportData(student, scores, buildFallbackPersonalization(student, scores, SAMPLE_COMPARISON), SAMPLE_COMPARISON, SAMPLE_PARENT_PROFILE, form.variant);

    test('report data passes the consistency and completeness checks', () => {
      expect(validateReportDataConsistency(data, form.variant).discrepancies).toEqual([]);
      expect(validateReportCompleteness(data, form.variant).errors).toEqual([]);
    });

    for (const [edition, html, pages] of [
      ['full', buildUniversalExecutiveHTMLReport(data), 56],
      ['executive', buildUniversalExecutiveSummaryHTMLReport(data), 15],
    ] as const) {
      test(`${edition} edition prints ${pages} complete pages`, async ({ page }) => {
        await page.setContent(html, { waitUntil: 'load', timeout: 90_000 });
        await page.waitForFunction(() => Array.from(document.querySelectorAll('style')).some((s) => (s.textContent || '').includes('--tw-')), null, { timeout: 30_000 });

        expect(await page.locator('.as-report-page').count()).toBe(pages);
        const text = await page.locator('body').innerText();
        expect(text).not.toMatch(/\bNaN\b|\bundefined\b|\[object Object\]|\[STUDENT\]/);
        // Regression: invented percentiles, sub-skill scores and norm claims were printed as fact.
        // (Exam goals such as "99th percentile in JEE" are allowed: they are targets, not scores.)
        expect(text).not.toMatch(/%ile|% Percentile|Percentile (Rank|Summary|Capacity)|50,000|Item Response Theory|Norm-Referenced|Sub-Facet/i);
        // Regression: constructs the test does not measure, and claims nobody can back up.
        expect(text).not.toMatch(/MBTI|Locus of Control|Fluid Intelligence|Crystallized|Processing Speed|Working Memory|Engine v5|Verified & Certified|Research Division|data scientists|Advisory Board|elite|extraordinary|exceptional/i);
        expect(text).toContain('Test Student');
        expect(text).toContain(String(scores.careerFitment[0].name));

        await page.emulateMedia({ media: 'print' });
        const pdf = await page.pdf({ format: 'A4', printBackground: true, preferCSSPageSize: true });
        const printed = (pdf.toString('latin1').match(/\/Type\s*\/Page(?!s)/g) || []).length;
        expect(printed).toBe(pages);
      });
    }
  });
}
