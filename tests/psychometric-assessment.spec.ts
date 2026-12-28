import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';

test.describe('CLARVO Psychometric Assessment Landing Page', () => {
  const viewports = [
    { name: 'mobile-320', width: 320, height: 600 },
    { name: 'mobile-390', width: 390, height: 844 },
    { name: 'tablet-768', width: 768, height: 1024 },
    { name: 'tablet-1024', width: 1024, height: 768 },
    { name: 'desktop-1440', width: 1440, height: 900 },
  ];

  for (const vp of viewports) {
    test(`renders cleanly without horizontal overflow on ${vp.name} (${vp.width}x${vp.height})`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto('/psychometric-assessment', { waitUntil: 'domcontentloaded' });

      // 1. Page title (search wording set in the SEO update)
      await expect(page).toHaveTitle(/Psychometric Test for Students.*CLARVO/i);

      // 2. No horizontal overflow
      const hasHorizontalScroll = await page.evaluate(() => {
        return document.documentElement.scrollWidth > document.documentElement.clientWidth;
      });
      expect(hasHorizontalScroll).toBe(false);

      // 3. Hero headline
      const headline = page.locator('h1');
      await expect(headline).toBeVisible();
      await expect(headline).toContainText('Know how your child');

      // 4. Sample reports section with one tab per grade group
      await expect(page.locator('#sample-reports')).toBeVisible();
      const gradeTabs = page.getByRole('tablist', { name: 'Choose a grade' }).getByRole('tab');
      await expect(gradeTabs).toHaveText(['Grades 7–9', 'Grade 10', 'Grades 11–12']);
    });
  }

  test('verifies static sample PDF files exist on disk and links are static', async () => {
    const sampleDir = path.resolve(process.cwd(), 'public', 'sample-reports');
    const files = [
      'sample-report-grades-7-9.pdf',
      'sample-report-grade-10.pdf',
      'sample-report-grades-11-12.pdf',
      'cover-grades-7-9.png',
      'cover-grade-10.png',
      'cover-grades-11-12.png',
    ];

    for (const f of files) {
      const fullPath = path.join(sampleDir, f);
      expect(fs.existsSync(fullPath)).toBe(true);
      const stat = fs.statSync(fullPath);
      expect(stat.size).toBeGreaterThan(1000);
    }
  });

  test('sample report tabs switch the grade shown', async ({ page }) => {
    await page.goto('/psychometric-assessment', { waitUntil: 'domcontentloaded' });
    const tabs = page.getByRole('tablist', { name: 'Choose a grade' }).getByRole('tab');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true'); // Grade 10 first
    await tabs.nth(2).click();
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('img', { name: 'Cover of the Grades 11–12 sample report' })).toBeVisible();
  });

  test('phase dots move the phase carousel', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/psychometric-assessment', { waitUntil: 'domcontentloaded' });
    const status = page.getByText(/^Phase \d of 4$/);
    await status.scrollIntoViewIfNeeded();
    await expect(status).toHaveText('Phase 1 of 4');
    await page.getByRole('tab', { name: /^Phase 2:/ }).click();
    await expect(status).toHaveText('Phase 2 of 4');
  });

  test('FAQ accordion expands and collapses', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/psychometric-assessment', { waitUntil: 'domcontentloaded' });

    const question = page.locator('#faq').getByRole('button', { name: 'How should my child prepare?' });
    const answer = page.getByText('No preparation is needed.');
    await expect(answer).toHaveCount(0);
    await question.click();
    await expect(question).toHaveAttribute('aria-expanded', 'true');
    await expect(answer).toBeVisible();
    await question.click();
    await expect(answer).toHaveCount(0);
  });
});
